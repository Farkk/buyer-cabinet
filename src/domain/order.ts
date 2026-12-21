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

type Billing =
  | { invoice: null; paymentStatus: null }
  | { invoice: Invoice; paymentStatus: 'unpaid' | 'paid' }

export type OrderView = Billing & {
  number: string
  payer: Payer
  processing: 'received' | 'matching' | 'partial' | 'completed'
  items: readonly OrderItem[]
  processedCount: number
  totalCount: number
  totalKopecks: number | null
  currency: 'RUB'
}

export type LoadOrder = (orderNumber: string, signal: AbortSignal) => Promise<OrderView>
