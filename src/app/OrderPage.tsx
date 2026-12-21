import { useEffect, useState } from 'react'
import type { LoadOrder, OrderView } from '../domain/order'
import { InvoicePanel } from '../features/invoice'
import { OrderItems } from '../features/order-items'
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
  const [attempt, setAttempt] = useState(0)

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
  }, [orderNumber, loadOrder, attempt])

  return (
    <main className="page">
      {state.status === 'loading' && (
        <p className="page-message" role="status">Загружаем заявку…</p>
      )}
      {state.status === 'error' && (
        <div className="page-message page-error">
          <p role="alert">Не удалось загрузить заявку</p>
          <button type="button" className="retry-button" onClick={() => setAttempt(attempt => attempt + 1)}>
            Повторить
          </button>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          <OrderOverview
            number={state.order.number}
            payer={state.order.payer}
            processing={state.order.processing}
          />
          <InvoicePanel
            processedCount={state.order.processedCount}
            totalCount={state.order.totalCount}
            totalKopecks={state.order.totalKopecks}
            hasInvoice={state.order.invoice !== null}
            pendingNames={state.order.items.filter(item => item.status === 'pending').map(item => item.clientName)}
          />
          <OrderItems items={state.order.items} />
        </>
      )}
    </main>
  )
}
