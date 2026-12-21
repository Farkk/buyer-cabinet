import type { Processing } from '../../domain/order'

export const demoScenarios = ['received', 'matching', 'current'] as const
export type DemoScenario = (typeof demoScenarios)[number]

export const processingByScenario = {
  received: 'received',
  matching: 'matching',
  current: 'partial',
} satisfies Record<DemoScenario, Processing>
