// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { summarizeOrder, type LoadOrder, type OrderView } from '../domain/order'
import { currentOrder } from '../test/orderFixtures'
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

it('переключает фильтр с клавиатуры и сохраняет сводку без повторной загрузки', async () => {
  const user = userEvent.setup()
  const items = currentOrder.items
  const loadOrder = vi.fn<LoadOrder>().mockResolvedValue({
    ...order,
    ...summarizeOrder(items),
    processing: 'partial',
    items,
  })
  render(<OrderPage orderNumber="853933" loadOrder={loadOrder} />)

  const summaryRegion = await screen.findByRole('region', { name: 'Сумма по подобранным позициям' })
  const summary = within(summaryRegion)
  expect(summary.getByText('9 из 10')).toBeTruthy()
  expect(summary.getByText('131 786 ₽')).toBeTruthy()
  const summaryBefore = summaryRegion.textContent
  const callsBefore = loadOrder.mock.calls.length

  const list = within(screen.getByRole('region', { name: 'Позиции заявки' }))
  const all = list.getByRole('button', { name: 'Все 10', pressed: true })
  const pending = list.getByRole('button', { name: 'Ожидают подбора 1', pressed: false })
  const rowNumbers = () => list.getAllByRole('rowheader').map(cell => cell.textContent)
  const originalNumbers = rowNumbers()
  expect(originalNumbers).toHaveLength(10)

  await user.tab()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Реквизиты' }))
  await user.tab()
  expect(document.activeElement).toBe(all)
  await user.tab()
  expect(document.activeElement).toBe(pending)
  await user.keyboard('{Enter}')

  expect(pending.getAttribute('aria-pressed')).toBe('true')
  expect(all.getAttribute('aria-pressed')).toBe('false')
  expect(list.getAllByRole('rowheader')).toEqual([list.getByRole('rowheader', { name: '10' })])
  const row = within(list.getByRole('row', { name: /Тройник DN160\/110 45°/ }))
  expect(row.getByText('4 шт.')).toBeTruthy()
  expect(row.getByText('Ожидает подбора')).toBeTruthy()
  expect(row.queryByText(/₽|рабочих д|Срок уточняется/)).toBeNull()
  expect(summaryRegion.textContent).toBe(summaryBefore)
  expect(loadOrder).toHaveBeenCalledTimes(callsBefore)

  await user.tab({ shift: true })
  expect(document.activeElement).toBe(all)
  await user.keyboard(' ')

  expect(all.getAttribute('aria-pressed')).toBe('true')
  expect(pending.getAttribute('aria-pressed')).toBe('false')
  expect(rowNumbers()).toEqual(originalNumbers)
  expect(summaryRegion.textContent).toBe(summaryBefore)
  expect(loadOrder).toHaveBeenCalledTimes(callsBefore)
})
