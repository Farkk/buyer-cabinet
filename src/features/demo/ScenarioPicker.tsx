import { processingLabels } from '../../domain/processing'
import { demoScenarios, processingByScenario, type DemoScenario } from './scenarios'
import styles from './ScenarioPicker.module.css'

type ScenarioPickerProps = {
  value: DemoScenario
  onChange: (value: DemoScenario) => void
}

export function ScenarioPicker({ value, onChange }: ScenarioPickerProps) {
  return (
    <label className={styles.picker}>
      <span>Демо</span>
      <select value={value} onChange={event => onChange(event.currentTarget.value as DemoScenario)}>
        {demoScenarios.map(scenario => (
          <option value={scenario} key={scenario}>{processingLabels[processingByScenario[scenario]]}</option>
        ))}
      </select>
    </label>
  )
}
