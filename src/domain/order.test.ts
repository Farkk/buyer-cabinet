import { expect, it } from 'vitest'
import { currentOrder, itemsWithKopecks, matchingItems, receivedItems } from '../test/orderFixtures'
import { summarizeOrder } from './order'

it.each([
  { name: 'без предложений', items: receivedItems, processedCount: 0, totalCount: 10, totalKopecks: null },
  { name: 'четыре предложения', items: matchingItems, processedCount: 4, totalCount: 10, totalKopecks: 5_473_400 },
  { name: 'девять предложений', items: currentOrder.items, processedCount: 9, totalCount: 10, totalKopecks: 13_178_600 },
  { name: 'две единицы по 101 копейке', items: itemsWithKopecks, processedCount: 1, totalCount: 1, totalKopecks: 202 },
])('считает итог по строкам: $name', ({ items, processedCount, totalCount, totalKopecks }) => {
  expect(summarizeOrder(items)).toEqual({ processedCount, totalCount, totalKopecks })
})

it('сверяет рассчитанную сводку с контрольными значениями исходного JSON', () => {
  const { items, ...controlTotals } = currentOrder

  expect(summarizeOrder(items)).toEqual({
    processedCount: controlTotals.processedCount,
    totalCount: controlTotals.totalCount,
    totalKopecks: controlTotals.totalKopecks,
  })
})
