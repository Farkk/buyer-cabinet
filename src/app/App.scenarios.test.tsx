// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'

const source = readFileSync('public/materials/order.json', 'utf8')

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

it.each(['поздний ответ', 'поздняя ошибка отмены'] as const)(
  'сохраняет полученную заявку, если прежний запрос завершился: %s',
  async completion => {
    window.history.replaceState(null, '', '/?demo=current')
    let returnCurrent!: (response: Response) => void
    let cancelCurrent!: (error: DOMException) => void
    const pendingCurrent = new Promise<Response>((resolve, reject) => {
      returnCurrent = resolve
      cancelCurrent = reject
    })
    const fetchOrder = vi.fn<typeof fetch>()
      .mockReturnValueOnce(pendingCurrent)
      .mockImplementationOnce(async () => new Response(source))
    vi.stubGlobal('fetch', fetchOrder)

    const user = userEvent.setup()
    render(<App />)

    expect(fetchOrder).toHaveBeenCalledTimes(1)
    const currentSignal = fetchOrder.mock.calls[0]?.[1]?.signal
    expect(currentSignal?.aborted).toBe(false)
    expect(screen.getByRole('status').textContent).toBe('Загружаем заявку…')

    await user.click(screen.getByRole('combobox', { name: 'Демо' }))
    await user.click(screen.getByRole('option', { name: 'Заявка получена' }))

    expect(window.location.search).toBe('?demo=received')
    expect(fetchOrder).toHaveBeenCalledTimes(2)
    expect(currentSignal?.aborted).toBe(true)
    await screen.findByText('Пока нет цен')

    await act(async () => {
      if (completion === 'поздний ответ') {
        returnCurrent(new Response(source))
      } else {
        cancelCurrent(new DOMException('Запрос отменён', 'AbortError'))
      }
    })

    const summary = within(screen.getByRole('region', { name: 'Сумма по подобранным позициям' }))
    const items = within(screen.getByRole('region', { name: 'Позиции заявки' }))
    expect(summary.getByText('0 из 10')).toBeTruthy()
    expect(summary.getByText('Пока нет цен')).toBeTruthy()
    expect(summary.getByText('Счёт ещё не выставлен')).toBeTruthy()
    expect(summary.queryByRole('link', { name: 'Скачать счёт (PDF)' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(items.getByRole('button', { name: 'Все 10', pressed: true })).toBeTruthy()
    expect(items.getByRole('button', { name: 'Ожидают подбора 10' })).toBeTruthy()
    expect(items.getAllByRole('rowheader')).toHaveLength(10)
    expect(items.getAllByText('Ожидает подбора', { exact: true })).toHaveLength(10)
  },
)
