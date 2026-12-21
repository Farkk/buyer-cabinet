import { useId } from 'react'
import { formatRubles } from '../../domain/formatRubles'
import type { OrderSummary } from '../../domain/order'
import styles from './InvoicePanel.module.css'

type InvoicePanelProps = OrderSummary & {
  hasInvoice: boolean
  pendingNames: readonly string[]
}

export function InvoicePanel({
  processedCount,
  totalCount,
  totalKopecks,
  hasInvoice,
  pendingNames,
}: InvoicePanelProps) {
  const headingId = useId()
  const progress = `${processedCount} из ${totalCount}`

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <div>
        <h2 className={styles.heading} id={headingId}>Сумма по подобранным позициям</h2>
        <p className={styles.amount}>
          {totalKopecks === null ? 'Пока нет цен' : formatRubles(totalKopecks)}
        </p>
      </div>

      <div className={styles.progress}>
        <p>Подобрано <strong>{progress}</strong></p>
        {totalCount > 0 && (
          <progress aria-label="Подобрано позиций" value={processedCount} max={totalCount} />
        )}
      </div>

      {totalKopecks !== null && pendingNames.length > 0 && (
        <p className={styles.note}>
          {hasInvoice ? (
            <>
              В счёт {processedCount === 1 ? 'вошла' : 'вошли'} {progress} позиций.{' '}
              {pendingNames.join(', ')} пока подбираем.{' '}
              Если добавим {pendingNames.length === 1 ? 'его' : 'их'} в предложение, общая сумма изменится.
            </>
          ) : (
            'Сумма может измениться по мере подбора остальных позиций.'
          )}
        </p>
      )}
    </section>
  )
}
