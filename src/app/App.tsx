import { ScenarioPicker, useDemo } from '../features/demo'
import { OrderPage } from './OrderPage'

export function App() {
  const { scenario, selectScenario, loadOrder } = useDemo()

  return (
    <>
      <header className="masthead">
        <div className="masthead-inner">
          <div className="masthead-brand">
            <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width="30" height="30" />
            <span>Кабинет покупателя</span>
          </div>
          <ScenarioPicker value={scenario} onChange={selectScenario} />
        </div>
      </header>
      <OrderPage key={scenario} orderNumber="853933" loadOrder={loadOrder} />
    </>
  )
}
