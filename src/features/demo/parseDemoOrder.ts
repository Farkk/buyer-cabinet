import { summarizeOrder, type OrderView } from '../../domain/order'

type DemoOrder = Omit<Extract<OrderView, { paymentStatus: 'unpaid' | 'paid' }>, 'processing'>
type OrderItem = OrderView['items'][number]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isKopecks(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isOrderItem(value: unknown): value is OrderItem {
  if (
    !isRecord(value)
    || !Number.isSafeInteger(value.id)
    || typeof value.clientName !== 'string'
    || typeof value.quantity !== 'number'
    || !Number.isFinite(value.quantity)
    || value.quantity <= 0
    || typeof value.unit !== 'string'
  ) {
    return false
  }

  if (value.status === 'matched') {
    return typeof value.supplierName === 'string'
      && typeof value.supplierSku === 'string'
      && isKopecks(value.unitPriceKopecks)
      && isKopecks(value.lineTotalKopecks)
      && (value.shippingEta === null || typeof value.shippingEta === 'string')
  }

  return value.status === 'pending'
    && value.supplierName === null
    && value.supplierSku === null
    && value.unitPriceKopecks === null
    && value.lineTotalKopecks === null
    && value.shippingEta === null
}

function isDemoOrder(value: unknown): value is DemoOrder {
  if (!isRecord(value) || !isRecord(value.payer) || !isRecord(value.invoice)) {
    return false
  }

  const { payer, invoice } = value
  return typeof value.number === 'string'
    && value.currency === 'RUB'
    && typeof value.totalCount === 'number'
    && typeof value.processedCount === 'number'
    && (value.totalKopecks === null || isKopecks(value.totalKopecks))
    && Array.isArray(value.items)
    && value.items.every(isOrderItem)
    && typeof payer.name === 'string'
    && typeof payer.inn === 'string'
    && typeof payer.kpp === 'string'
    && typeof payer.address === 'string'
    && typeof payer.email === 'string'
    && typeof payer.isFictional === 'boolean'
    && typeof payer.note === 'string'
    && typeof invoice.number === 'string'
    && typeof invoice.filename === 'string'
    && typeof invoice.url === 'string'
    && typeof invoice.isTraining === 'boolean'
    && typeof invoice.note === 'string'
    && (value.paymentStatus === 'unpaid' || value.paymentStatus === 'paid')
}

export function parseDemoOrder(value: unknown, orderNumber: string) {
  if (!isDemoOrder(value)) {
    throw new Error('В исходных данных заявки отсутствуют поля ожидаемого формата')
  }

  if (value.number !== orderNumber) {
    throw new Error('Номер заявки в ответе не совпадает с запрошенным')
  }

  for (const item of value.items) {
    if (item.status === 'matched' && item.lineTotalKopecks !== item.unitPriceKopecks * item.quantity) {
      throw new Error(`Сумма позиции № ${item.id} не совпадает с ценой и количеством`)
    }
  }

  const summary = summarizeOrder(value.items)

  if (value.totalCount !== summary.totalCount) {
    throw new Error('Число строк заявки не совпадает с контрольным значением')
  }

  if (value.processedCount !== summary.processedCount) {
    throw new Error('Число подобранных позиций не совпадает с контрольным значением')
  }

  if (value.totalKopecks !== summary.totalKopecks) {
    throw new Error('Итог заявки не совпадает с суммой подобранных позиций')
  }

  return { order: value, summary }
}
