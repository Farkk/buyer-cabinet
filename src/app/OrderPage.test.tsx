// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { LoadOrder, OrderView } from '../domain/order'
import { OrderPage } from './OrderPage'

afterEach(cleanup)

const order: OrderView = {
  number: '853933',
  payer: {
    name: 'Проверка подмены',
    inn: '0000000000',
    kpp: '000000000',
    address: 'Учебный адрес, дом 0',
    email: 'buyer@example.com',
    isFictional: true,
    note: 'Вымышленные учебные реквизиты. Не для реальных платежей.',
  },
  processing: 'received',
  items: [],
  processedCount: 0,
  totalCount: 0,
  totalKopecks: null,
  currency: 'RUB',
  invoice: null,
  paymentStatus: null,
}

it('показывает плательщика из переданного загрузчика и передаёт ему сигнал отмены', async () => {
  const loadOrder = vi.fn(async (_number: string, _signal: AbortSignal) => order)
  const { unmount } = render(<OrderPage orderNumber="853933" loadOrder={loadOrder} />)

  expect(screen.getByRole('status').textContent).toBe('Загружаем заявку…')
  expect(await screen.findByText('Проверка подмены')).toBeTruthy()
  expect(screen.getByRole('heading', { name: 'Заявка № 853933' })).toBeTruthy()
  expect(loadOrder).toHaveBeenCalledExactlyOnceWith('853933', expect.any(AbortSignal))
  const [, signal] = loadOrder.mock.calls[0]
  expect(signal.aborted).toBe(false)

  unmount()

  expect(signal.aborted).toBe(true)
})

it('после ошибки повторно запрашивает ту же заявку и показывает её после ответа', async () => {
  let finishRetry!: (order: OrderView) => void
  const retryResponse = new Promise<OrderView>(resolve => {
    finishRetry = resolve
  })
  const loadOrder = vi.fn<LoadOrder>()
    .mockRejectedValueOnce(new Error('ECONNRESET'))
    .mockReturnValueOnce(retryResponse)

  render(<OrderPage orderNumber="853933" loadOrder={loadOrder} />)

  expect((await screen.findByRole('alert')).textContent).toBe('Не удалось загрузить заявку')
  expect(screen.queryByText(/ECONNRESET/)).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Повторить' }))

  expect(screen.getByRole('status').textContent).toBe('Загружаем заявку…')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(loadOrder.mock.calls.map(([number]) => number)).toEqual(['853933', '853933'])

  finishRetry(order)

  expect(await screen.findByRole('heading', { name: 'Заявка № 853933' })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.queryByRole('status')).toBeNull()
})
