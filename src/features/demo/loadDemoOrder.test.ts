import { readFileSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { loadDemoOrder } from './index'

afterEach(() => vi.unstubAllGlobals())

it('восстанавливает исходное предложение после переходов через ранние этапы', async () => {
  const source = JSON.parse(readFileSync('public/materials/order.json', 'utf8'))
  const original = structuredClone(source)
  const fetchOrder = vi.fn(async () => {
    const response = new Response()
    vi.spyOn(response, 'json').mockResolvedValue(source)
    return response
  })
  vi.stubGlobal('fetch', fetchOrder)

  const signal = new AbortController().signal
  const current = await loadDemoOrder('853933', signal, 'current')
  const received = await loadDemoOrder('853933', signal, 'received')
  const matching = await loadDemoOrder('853933', signal, 'matching')
  const restored = await loadDemoOrder('853933', signal, 'current')

  expect(fetchOrder).toHaveBeenCalledTimes(4)
  expect(source).toEqual(original)
  expect(restored).toEqual(current)
  expect(current).toMatchObject({
    processing: 'partial',
    processedCount: 9,
    totalCount: 10,
    totalKopecks: 13_178_600,
    invoice: { number: 'DEMO-853933', filename: 'invoice-demo.pdf' },
    paymentStatus: 'unpaid',
  })
  expect(current.items).toEqual(original.items)
  expect(received).toMatchObject({
    processing: 'received',
    processedCount: 0,
    totalCount: 10,
    totalKopecks: null,
    invoice: null,
    paymentStatus: null,
  })
  expect(matching).toMatchObject({
    processing: 'matching',
    processedCount: 4,
    totalCount: 10,
    totalKopecks: 5_473_400,
    invoice: null,
    paymentStatus: null,
  })

  for (const order of [received, matching, current, restored]) {
    expect(order.items.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(order.items.map(({ clientName, quantity, unit }) => ({ clientName, quantity, unit })))
      .toEqual(current.items.map(({ clientName, quantity, unit }) => ({ clientName, quantity, unit })))
  }

  expect(matching.items.filter(item => item.status === 'matched')).toEqual(current.items.slice(0, 4))
  const hiddenRows = [...received.items, ...matching.items.slice(4)]
  for (const item of hiddenRows) {
    expect(item).toMatchObject({
      status: 'pending',
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
    })
  }
})
