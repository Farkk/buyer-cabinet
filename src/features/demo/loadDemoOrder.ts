import type { LoadOrder, OrderView } from '../../domain/order'

type DemoOrder = Omit<Extract<OrderView, { paymentStatus: 'unpaid' | 'paid' }>, 'processing'>

export const loadDemoOrder: LoadOrder = async (orderNumber, signal) => {
  const base = import.meta.env.BASE_URL
  const response = await fetch(`${base}materials/order.json`, { signal })

  if (!response.ok) {
    throw new Error(`Не удалось получить данные заявки (HTTP ${response.status})`)
  }

  const order: DemoOrder = await response.json()

  if (order.number !== orderNumber) {
    throw new Error('Номер заявки в ответе не совпадает с запрошенным')
  }

  return {
    number: order.number,
    payer: order.payer,
    processing: 'partial',
    items: order.items,
    processedCount: order.processedCount,
    totalCount: order.totalCount,
    totalKopecks: order.totalKopecks,
    currency: order.currency,
    invoice: {
      ...order.invoice,
      url: base + order.invoice.url.replace(/^\//, ''),
    },
    paymentStatus: order.paymentStatus,
  }
}
