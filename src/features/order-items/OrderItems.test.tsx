// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import type { OrderView } from '../../domain/order'
import { OrderItems } from './index'

afterEach(cleanup)

it('показывает уточнение срока только для подобранной позиции', () => {
  const items: OrderView['items'] = [
    {
      id: 1,
      clientName: 'Отвод DN110 45°',
      supplierName: 'Отвод ПВХ DN110 45°',
      supplierSku: 'DEMO-001',
      quantity: 2,
      unit: 'шт.',
      status: 'matched',
      unitPriceKopecks: 101,
      lineTotalKopecks: 202,
      shippingEta: null,
    },
    {
      id: 2,
      clientName: 'Тройник DN160/110 45°',
      supplierName: null,
      supplierSku: null,
      quantity: 4,
      unit: 'шт.',
      status: 'pending',
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
    },
  ]

  render(<OrderItems items={items} />)

  const matched = within(screen.getByRole('row', { name: /Отвод DN110 45°/ }))
  const pending = within(screen.getByRole('row', { name: /Тройник DN160\/110 45°/ }))

  expect(matched.getByText('Срок уточняется')).toBeTruthy()
  expect(matched.getByText('1,01 ₽')).toBeTruthy()
  expect(matched.getByText('2,02 ₽')).toBeTruthy()
  expect(pending.getByText('Ожидает подбора')).toBeTruthy()
  expect(pending.queryByText('Срок уточняется')).toBeNull()
  expect(pending.queryByText(/₽/)).toBeNull()
})
