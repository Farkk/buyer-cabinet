// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { OrderView } from '../domain/order'
import { OrderPage } from './OrderPage'

afterEach(cleanup)

it('показывает плательщика из переданного загрузчика и передаёт ему сигнал отмены', async () => {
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
