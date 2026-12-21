import { summarizeOrder, type OrderView } from '../../domain/order'
import { processingByScenario, type DemoScenario } from './scenarios'

type DemoOrder = Omit<Extract<OrderView, { paymentStatus: 'unpaid' | 'paid' }>, 'processing'>
const matchingIds = new Set([1, 2, 3, 4])

export async function loadDemoOrder(
  orderNumber: string,
  signal: AbortSignal,
  scenario: DemoScenario = 'current',
): Promise<OrderView> {
  const base = import.meta.env.BASE_URL
  const response = await fetch(`${base}materials/order.json`, { signal })

  if (!response.ok) {
    throw new Error(`Не удалось получить данные заявки (HTTP ${response.status})`)
  }

  const order: DemoOrder = await response.json()

  if (order.number !== orderNumber) {
    throw new Error('Номер заявки в ответе не совпадает с запрошенным')
  }

  const items = scenario === 'current' ? order.items : order.items.map((item): OrderView['items'][number] => {
    if (scenario === 'matching' && matchingIds.has(item.id)) return item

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
  const view = {
    number: order.number,
    payer: order.payer,
    processing: processingByScenario[scenario],
    items,
    ...summarizeOrder(items),
    currency: order.currency,
  }

  if (scenario !== 'current') {
    return { ...view, invoice: null, paymentStatus: null }
  }

  return {
    ...view,
    invoice: {
      ...order.invoice,
      url: base + order.invoice.url.replace(/^\//, ''),
    },
    paymentStatus: order.paymentStatus,
  }
}
