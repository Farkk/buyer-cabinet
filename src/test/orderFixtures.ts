import { readFileSync } from 'node:fs'
import type { OrderView } from '../domain/order'

export const currentOrder: Pick<OrderView, 'items' | 'totalCount' | 'processedCount' | 'totalKopecks'> = JSON.parse(
  readFileSync('public/materials/order.json', 'utf8'),
)

function keepOffers(ids: readonly number[]): OrderView['items'] {
  return currentOrder.items.map(item => {
    if (ids.includes(item.id)) return item

    return {
      ...item,
      status: 'pending',
      supplierName: null,
      supplierSku: null,
      unitPriceKopecks: null,
      lineTotalKopecks: null,
      shippingEta: null,
    }
  })
}

export const receivedItems = keepOffers([])
export const matchingItems = keepOffers([1, 2, 3, 4])

export const itemsWithKopecks: OrderView['items'] = [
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
]
