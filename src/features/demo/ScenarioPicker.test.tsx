// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { ScenarioPicker } from './ScenarioPicker'

afterEach(cleanup)

it('выбирает этап стрелками и Enter, а Escape оставляет исходный выбор', async () => {
  const user = userEvent.setup()
  const selectScenario = vi.fn()
  render(<ScenarioPicker value="current" onChange={selectScenario} />)

  const picker = screen.getByRole('combobox', { name: 'Демо' })
  await user.tab()
  expect(document.activeElement).toBe(picker)

  await user.keyboard('{Enter}{ArrowUp}')
  const matching = screen.getByRole('option', { name: 'Подбираем товары' })
  expect(picker.getAttribute('aria-activedescendant')).toBe(matching.id)
  expect(screen.getByRole('option', { selected: true }).textContent).toBe('Часть предложения готова')
  await user.keyboard('{Escape}')
  expect(picker.getAttribute('aria-expanded')).toBe('false')
  expect(selectScenario).not.toHaveBeenCalled()

  await user.keyboard('{Home}{ArrowDown}{Enter}')
  expect(selectScenario).toHaveBeenCalledExactlyOnceWith('matching')
  expect(picker.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(picker)
})
