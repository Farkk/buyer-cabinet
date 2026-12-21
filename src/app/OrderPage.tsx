import { useEffect, useState } from 'react'
import type { LoadOrder, OrderView } from '../domain/order'
import { OrderOverview } from '../features/order-overview'

type OrderPageProps = {
  orderNumber: string
  loadOrder: LoadOrder
}

type PageState =
  | { status: 'loading' }
  | { status: 'ready'; order: OrderView }
  | { status: 'error' }

export function OrderPage({ orderNumber, loadOrder }: OrderPageProps) {
  const [state, setState] = useState<PageState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function requestOrder() {
      setState({ status: 'loading' })

      try {
        const order = await loadOrder(orderNumber, controller.signal)

        if (!controller.signal.aborted) {
          setState({ status: 'ready', order })
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error' })
        }
      }
    }

    void requestOrder()

    return () => controller.abort()
  }, [orderNumber, loadOrder])

  return (
    <main className="page">
      {state.status === 'loading' && (
        <p className="page-message" role="status">Загружаем заявку…</p>
      )}
      {state.status === 'error' && (
        <p className="page-message" role="alert">Не удалось загрузить заявку</p>
      )}
      {state.status === 'ready' && (
        <OrderOverview number={state.order.number} payer={state.order.payer} />
      )}
    </main>
  )
}
