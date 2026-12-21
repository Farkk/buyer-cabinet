import { useCallback, useEffect, useState } from 'react'
import type { LoadOrder } from '../../domain/order'
import { loadDemoOrder } from './loadDemoOrder'
import type { DemoScenario } from './scenarios'

function readScenario(): DemoScenario {
  const value = new URLSearchParams(window.location.search).get('demo')
  return value === 'received' || value === 'matching' ? value : 'current'
}

export function useDemo() {
  const [scenario, setScenario] = useState(readScenario)

  useEffect(() => {
    const restoreScenario = () => setScenario(readScenario())
    window.addEventListener('popstate', restoreScenario)
    return () => window.removeEventListener('popstate', restoreScenario)
  }, [])

  const loadOrder = useCallback<LoadOrder>(
    (orderNumber, signal) => loadDemoOrder(orderNumber, signal, scenario),
    [scenario],
  )

  function selectScenario(value: DemoScenario) {
    const address = new URL(window.location.href)

    if (address.searchParams.get('demo') !== value) {
      address.searchParams.set('demo', value)
      window.history.pushState(null, '', address)
    }

    setScenario(value)
  }

  return { scenario, selectScenario, loadOrder }
}
