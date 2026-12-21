import { useId } from 'react'
import type { Processing } from '../../domain/order'
import { processingLabels } from '../../domain/processing'
import styles from './OrderOverview.module.css'

const stages: readonly Processing[] = ['received', 'matching', 'partial', 'completed']

const guidance = {
  received: 'Мы получили заявку. Можно проверить состав и реквизиты. Пока от вас ничего не требуется.',
  matching: 'Уточняем цены и сроки у поставщиков. Дождитесь предложения. Пока от вас ничего не требуется.',
  partial: 'Можно сверить предложенные товары. Подбор остальных позиций продолжается. Ваше участие пока не требуется.',
  completed: 'Подбор завершён. Можно сверить окончательный состав и итог.',
} satisfies Record<Processing, string>

export function OrderStages({ processing }: { processing: Processing }) {
  const headingId = useId()
  const currentIndex = stages.indexOf(processing)

  return (
    <section className={styles.stages} aria-labelledby={headingId}>
      <h2 id={headingId}>Ход обработки</h2>

      <ol className={styles.stageList} role="list">
        {stages.map((stage, index) => {
          const isCurrent = stage === processing
          const status = isCurrent ? 'Текущий этап' : index < currentIndex ? 'Пройдено' : 'Впереди'

          return (
            <li className={styles.stage} key={stage} aria-current={isCurrent ? 'step' : undefined}>
              <span className={styles.stageStatus}>{status}</span>
              <span className={styles.stageName}>{processingLabels[stage]}</span>
            </li>
          )
        })}
      </ol>

      <p className={styles.stageGuidance}>{guidance[processing]}</p>
    </section>
  )
}
