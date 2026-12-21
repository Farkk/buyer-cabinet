// @vitest-environment jsdom

import { readFileSync } from 'node:fs'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import type { LoadOrder } from '../domain/order'
import { loadDemoOrder } from '../features/demo'
import { OrderPage } from './OrderPage'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('скрывает сводку при расхождении в копейку и восстанавливает заявку после повтора', async () => {
  const source = readFileSync('public/materials/order.json', 'utf8')
  const invalidOrder = JSON.parse(source)
  invalidOrder.totalKopecks = 13_178_601
  const fetchOrder = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(source))
    .mockResolvedValueOnce(Response.json(invalidOrder))
    .mockResolvedValueOnce(new Response(source))
  vi.stubGlobal('fetch', fetchOrder)
  const user = userEvent.setup()

  const { rerender } = render(<OrderPage orderNumber="853933" loadOrder={loadDemoOrder} />)
  expect(await screen.findByRole('link', { name: 'Скачать счёт (PDF)' })).toBeTruthy()

  const reloadOrder: LoadOrder = (orderNumber, signal) => loadDemoOrder(orderNumber, signal)
  rerender(<OrderPage orderNumber="853933" loadOrder={reloadOrder} />)

  expect((await screen.findByRole('alert')).textContent).toBe('Не удалось загрузить заявку')
  expect(screen.queryByRole('region', { name: 'Сумма по подобранным позициям' })).toBeNull()
  expect(screen.queryByText(/131\s786/)).toBeNull()
  expect(screen.queryByRole('link', { name: 'Скачать счёт (PDF)' })).toBeNull()

  await user.click(screen.getByRole('button', { name: 'Повторить' }))

  const summary = within(await screen.findByRole('region', { name: 'Сумма по подобранным позициям' }))
  expect(summary.getByText('9 из 10')).toBeTruthy()
  expect(summary.getByText('131 786 ₽')).toBeTruthy()
  expect(summary.getByRole('link', { name: 'Скачать счёт (PDF)' })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(fetchOrder).toHaveBeenCalledTimes(3)
})
