import { ScenarioPicker, useDemo } from '../features/demo'
import { OrderPage } from './OrderPage'

export function App() {
  const { scenario, selectScenario, loadOrder } = useDemo()

  return (
    <>
      <header className="masthead">
        <div className="masthead-inner">
          <div className="masthead-brand">
            <svg viewBox="0 0 36 36" aria-hidden="true" width="30" height="30">
              <path fill="#00A99D" d="M18 1 33 9.5 18 18 3 9.5Z" />
              <path fill="#00897F" d="M2 12 16.8 20.4V35L2 26.6Z" />
              <path fill="#005D58" d="M34 12 19.2 20.4V35L34 26.6Z" />
              <path fill="#FFF" d="M10.5 5.25 25.5 13.75 28 12.35 13 3.85Z" />
            </svg>
            <span>Кабинет покупателя</span>
          </div>
          <ScenarioPicker value={scenario} onChange={selectScenario} />
        </div>
      </header>
      <OrderPage key={scenario} orderNumber="853933" loadOrder={loadOrder} />
    </>
  )
}
