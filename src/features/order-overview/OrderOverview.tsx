import { useId, useState } from 'react'
import type { Payer, Processing } from '../../domain/order'
import { OrderStages } from './OrderStages'
import styles from './OrderOverview.module.css'

type OrderOverviewProps = {
  number: string
  payer: Payer
  processing: Processing
}

export function OrderOverview({ number, payer, processing }: OrderOverviewProps) {
  const panelId = useId()
  const headingId = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <article className={styles.overview}>
      <div className={styles.heading}>
        <div>
          <h1>Заявка № {number}</h1>
          <p className={styles.payer}>{payer.name}</p>
        </div>
        <button
          className={styles.toggle}
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded(!expanded)}
        >
          Реквизиты
          <span className={styles.chevron} aria-hidden="true" />
        </button>
      </div>

      <section id={panelId} aria-labelledby={headingId} hidden={!expanded} className={styles.requisites}>
        <h2 id={headingId}>Реквизиты плательщика</h2>
        <dl className={styles.fields}>
          <div>
            <dt>ИНН</dt>
            <dd>{payer.inn}</dd>
          </div>
          <div>
            <dt>КПП</dt>
            <dd>{payer.kpp}</dd>
          </div>
          <div>
            <dt>Адрес</dt>
            <dd>{payer.address}</dd>
          </div>
          <div>
            <dt>Электронная почта</dt>
            <dd>{payer.email}</dd>
          </div>
        </dl>
        {payer.isFictional && <p className={styles.note}>{payer.note}</p>}
      </section>

      <OrderStages processing={processing} />
    </article>
  )
}
