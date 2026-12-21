import { useId } from 'react'
import { formatRubles } from '../../domain/formatRubles'
import type { Billing, OrderSummary } from '../../domain/order'
import styles from './InvoicePanel.module.css'

type InvoicePanelProps = OrderSummary & {
  billing: Billing
  pendingNames: readonly string[]
}

export function InvoicePanel({
  processedCount,
  totalCount,
  totalKopecks,
  billing,
  pendingNames,
}: InvoicePanelProps) {
  const headingId = useId()
  const trainingNoteId = useId()
  const { invoice, paymentStatus } = billing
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
          {invoice ? (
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

      {invoice ? (
        <div className={styles.billing}>
          <div>
            <p className={styles.invoiceDetails}>
              <strong>Счёт № {invoice.number}</strong>
              <span className={styles.paymentStatus}>
                {paymentStatus === 'paid' ? 'Оплачен' : 'Не оплачен'}
              </span>
            </p>
            {invoice.isTraining && (
              <p className={styles.trainingNote} id={trainingNoteId}>Учебный счёт. Оплачивать не нужно.</p>
            )}
          </div>
          <a
            className={styles.download}
            href={invoice.url}
            download={invoice.filename}
            aria-describedby={invoice.isTraining ? trainingNoteId : undefined}
          >
            Скачать счёт (PDF)
          </a>
        </div>
      ) : (
        <p className={styles.unissued}>Счёт ещё не выставлен</p>
      )}
    </section>
  )
}
