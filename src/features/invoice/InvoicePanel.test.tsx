// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { summarizeOrder } from '../../domain/order'
import { currentOrder, itemsWithKopecks, matchingItems, receivedItems } from '../../test/orderFixtures'
import { InvoicePanel } from './index'

afterEach(cleanup)

it.each([
  { name: 'без цен', items: receivedItems, hasInvoice: false, progress: '0 из 10', amount: 'Пока нет цен' },
  { name: 'четыре предложения', items: matchingItems, hasInvoice: false, progress: '4 из 10', amount: '54 734 ₽' },
  { name: 'девять предложений', items: currentOrder.items, hasInvoice: true, progress: '9 из 10', amount: '131 786 ₽' },
  { name: 'сумма с копейками', items: itemsWithKopecks, hasInvoice: false, progress: '1 из 1', amount: '2,02 ₽' },
])('отображает прогресс и сумму: $name', ({ items, hasInvoice, progress, amount }) => {
  const pendingNames = items.filter(item => item.status === 'pending').map(item => item.clientName)
  render(<InvoicePanel {...summarizeOrder(items)} hasInvoice={hasInvoice} pendingNames={pendingNames} />)

  const summary = within(screen.getByRole('region', { name: 'Сумма по подобранным позициям' }))
  expect(summary.getByText(progress)).toBeTruthy()
  expect(summary.getByText(amount)).toBeTruthy()
  expect(summary.queryByText('0 ₽', { exact: true })).toBeNull()
})
