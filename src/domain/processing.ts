import type { Processing } from './order'

export const processingLabels = {
  received: 'Заявка получена',
  matching: 'Подбираем товары',
  partial: 'Часть предложения готова',
  completed: 'Подбор завершён',
} satisfies Record<Processing, string>
