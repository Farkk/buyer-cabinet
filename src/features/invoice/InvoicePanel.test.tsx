// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { summarizeOrder } from '../../domain/order'
import { currentOrder, itemsWithKopecks, matchingItems, receivedItems } from '../../test/orderFixtures'
import { InvoicePanel } from './index'

afterEach(cleanup)

const unissuedBilling = { invoice: null, paymentStatus: null }
const issuedBilling = {
  invoice: {
    number: 'DEMO-853933',
    filename: 'invoice-demo.pdf',
    url: '/materials/invoice-demo.pdf',
    isTraining: true,
    note: 'Учебный счёт. Не для реальных платежей.',
  },
  paymentStatus: 'unpaid',
} as const

it.each([
  { name: 'без цен', items: receivedItems, billing: unissuedBilling, progress: '0 из 10', amount: 'Пока нет цен' },
  { name: 'четыре предложения', items: matchingItems, billing: unissuedBilling, progress: '4 из 10', amount: '54 734 ₽' },
  { name: 'девять предложений', items: currentOrder.items, billing: issuedBilling, progress: '9 из 10', amount: '131 786 ₽' },
  { name: 'сумма с копейками', items: itemsWithKopecks, billing: unissuedBilling, progress: '1 из 1', amount: '2,02 ₽' },
])('отображает прогресс и сумму: $name', ({ items, billing, progress, amount }) => {
  const pendingNames = items.filter(item => item.status === 'pending').map(item => item.clientName)
  render(<InvoicePanel {...summarizeOrder(items)} billing={billing} pendingNames={pendingNames} />)

  const summary = within(screen.getByRole('region', { name: 'Сумма по подобранным позициям' }))
  expect(summary.getByText(progress)).toBeTruthy()
  expect(summary.getByText(amount)).toBeTruthy()
  expect(summary.queryByText('0 ₽', { exact: true })).toBeNull()
})

it('показывает состояние без счёта без ссылки и статуса оплаты', () => {
  render(<InvoicePanel
    {...summarizeOrder(matchingItems)}
    billing={unissuedBilling}
    pendingNames={[]}
  />)

  const summary = within(screen.getByRole('region', { name: 'Сумма по подобранным позициям' }))
  expect(summary.getByText('Счёт ещё не выставлен')).toBeTruthy()
  expect(summary.queryByRole('link', { name: 'Скачать счёт (PDF)' })).toBeNull()
  expect(summary.queryByText(/^(Не оплачен|Оплачен)$/)).toBeNull()
})

it('откладывает оплату при незавершённом подборе и оставляет PDF для сверки', () => {
  render(
    <InvoicePanel
      {...summarizeOrder(currentOrder.items)}
      billing={issuedBilling}
      pendingNames={['Тройник DN160/110 45°']}
    />,
  )

  expect(screen.getByText('Оплата после завершения подбора')).toBeTruthy()
  expect(screen.queryByText('Учебный счёт. Оплачивать не нужно.')).toBeNull()
  expect(screen.getByRole('link', { name: 'Скачать счёт (PDF)' }).getAttribute('download')).toBe('invoice-demo.pdf')
})
