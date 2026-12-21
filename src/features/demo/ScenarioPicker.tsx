import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { processingLabels } from '../../domain/processing'
import { demoScenarios, processingByScenario, type DemoScenario } from './scenarios'
import styles from './ScenarioPicker.module.css'

type ScenarioPickerProps = {
  value: DemoScenario
  onChange: (value: DemoScenario) => void
}

export function ScenarioPicker({ value, onChange }: ScenarioPickerProps) {
  const labelId = useId()
  const listId = useId()
  const control = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const selectedIndex = demoScenarios.indexOf(value)
  const open = activeIndex !== null

  useEffect(() => {
    if (!open) return

    function handleOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !control.current?.contains(event.target)) {
        setActiveIndex(null)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    return () => document.removeEventListener('pointerdown', handleOutsideClick)
  }, [open])

  function choose(scenario: DemoScenario) {
    setActiveIndex(null)
    onChange(scenario)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const lastIndex = demoScenarios.length - 1

    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (activeIndex === null) setActiveIndex(selectedIndex)
        else choose(demoScenarios[activeIndex])
        break
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex(activeIndex === null ? selectedIndex : Math.min(activeIndex + 1, lastIndex))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex(activeIndex === null ? selectedIndex : Math.max(activeIndex - 1, 0))
        break
      case 'Home':
      case 'End':
        event.preventDefault()
        setActiveIndex(event.key === 'Home' ? 0 : lastIndex)
        break
      case 'Escape':
        if (open) event.preventDefault()
        setActiveIndex(null)
        break
    }
  }

  return (
    <div className={styles.picker}>
      <span className={styles.label} id={labelId}>Демо</span>
      <div className={styles.control} ref={control}>
        <button
          type="button"
          role="combobox"
          aria-labelledby={labelId}
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
          className={styles.trigger}
          onClick={event => {
            event.currentTarget.focus()
            setActiveIndex(open ? null : selectedIndex)
          }}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
        >
          <span>{processingLabels[processingByScenario[value]]}</span>
          <span className={styles.chevron} aria-hidden="true" />
        </button>
        <div className={styles.options} id={listId} role="listbox" aria-labelledby={labelId} hidden={!open}>
          {demoScenarios.map((scenario, index) => (
            <div
              key={scenario}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={value === scenario}
              data-active={index === activeIndex}
              className={styles.option}
              onMouseDown={event => event.preventDefault()}
              onClick={() => choose(scenario)}
            >
              {processingLabels[processingByScenario[scenario]]}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
