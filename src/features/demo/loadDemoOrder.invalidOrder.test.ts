import { readFileSync } from 'node:fs'
import { afterEach, expect, it, vi } from 'vitest'
import { loadDemoOrder } from './index'

const source = readFileSync('public/materials/order.json', 'utf8')

afterEach(() => vi.unstubAllGlobals())

it.each([
  {
    name: 'неверный номер заявки',
    change: { number: '000000' },
    error: 'Номер заявки в ответе не совпадает с запрошенным',
  },
  {
    name: 'неверное количество строк',
    change: { totalCount: 11 },
    error: 'Число строк заявки не совпадает с контрольным значением',
  },
  {
    name: 'неверное количество подобранных позиций',
    change: { processedCount: 8 },
    error: 'Число подобранных позиций не совпадает с контрольным значением',
  },
  {
    name: 'расхождение итога на одну копейку',
    change: { totalKopecks: 13_178_601 },
    error: 'Итог заявки не совпадает с суммой подобранных позиций',
  },
])('отклоняет ответ: $name', async ({ change, error }) => {
  const invalidOrder = { ...JSON.parse(source), ...change }
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json(invalidOrder)))

  await expect(loadDemoOrder('853933', new AbortController().signal)).rejects.toThrow(error)
})

it('отклоняет неверную сумму позиции при согласованном общем итоге', async () => {
  const invalidOrder = JSON.parse(source)
  invalidOrder.items[0].lineTotalKopecks += 1
  invalidOrder.totalKopecks += 1
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json(invalidOrder)))

  await expect(loadDemoOrder('853933', new AbortController().signal))
    .rejects.toThrow('Сумма позиции № 1 не совпадает с ценой и количеством')
})

it('отклоняет нечитаемый JSON', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('{"number":')))

  await expect(loadDemoOrder('853933', new AbortController().signal)).rejects.toThrow(SyntaxError)
})

it.each(['received', 'matching'] as const)('проверяет исходные строки до сценария %s', async scenario => {
  const invalidOrder = JSON.parse(source)
  invalidOrder.items[8].lineTotalKopecks += 1
  invalidOrder.totalKopecks += 1
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json(invalidOrder)))

  await expect(loadDemoOrder('853933', new AbortController().signal, scenario))
    .rejects.toThrow('Сумма позиции № 9 не совпадает с ценой и количеством')
})

it('принимает корректный исходный ответ', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(source)))

  await expect(loadDemoOrder('853933', new AbortController().signal)).resolves.toMatchObject({
    number: '853933',
    totalCount: 10,
    processedCount: 9,
    totalKopecks: 13_178_600,
    invoice: { number: 'DEMO-853933' },
  })
})
