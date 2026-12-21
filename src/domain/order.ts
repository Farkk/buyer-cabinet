export type Payer = {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

type Invoice = {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

type OrderItem = {
  id: number
  clientName: string
  quantity: number
  unit: string
} & (
  | {
      status: 'matched'
      supplierName: string
      supplierSku: string
      unitPriceKopecks: number
      lineTotalKopecks: number
      shippingEta: string | null
    }
  | {
      status: 'pending'
      supplierName: null
      supplierSku: null
      unitPriceKopecks: null
      lineTotalKopecks: null
      shippingEta: null
    }
)

export type Billing =
  | { invoice: null; paymentStatus: null }
  | { invoice: Invoice; paymentStatus: 'unpaid' | 'paid' }

export type OrderSummary = {
  processedCount: number
  totalCount: number
  totalKopecks: number | null
}

export type Processing = 'received' | 'matching' | 'partial' | 'completed'

export type OrderView = Billing & OrderSummary & {
  number: string
  payer: Payer
  processing: Processing
  items: readonly OrderItem[]
  currency: 'RUB'
}

export type LoadOrder = (orderNumber: string, signal: AbortSignal) => Promise<OrderView>

export function summarizeOrder(items: readonly OrderItem[]): OrderSummary {
  let processedCount = 0
  let totalKopecks = 0

  for (const item of items) {
    if (item.status === 'matched') {
      processedCount += 1
      totalKopecks += item.quantity * item.unitPriceKopecks
    }
  }

  return {
    processedCount,
    totalCount: items.length,
    totalKopecks: processedCount > 0 ? totalKopecks : null,
  }
}
