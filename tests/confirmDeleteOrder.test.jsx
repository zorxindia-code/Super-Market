// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import ConfirmDeleteOrder from '../src/admin/orders/ConfirmDeleteOrder.jsx'

afterEach(cleanup)
const order = (status) => ({ id: 8, status, customer: 'Shijin', total: 25.9 })

describe('ConfirmDeleteOrder', () => {
  it('says an open order goes back into stock, with no sale option', () => {
    render(<ConfirmDeleteOrder order={order('CONFIRMED')} onConfirm={vi.fn()} onClose={vi.fn()} />)
    expect(screen.getByText(/will be cancelled, its items go back into stock/)).toBeTruthy()
    expect(screen.queryByRole('checkbox')).toBeNull()
  })
  it('keeps the sale of a delivered order unless the box is ticked', async () => {
    const onConfirm = vi.fn()
    render(<ConfirmDeleteOrder order={order('DELIVERED')} onConfirm={onConfirm} onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
    expect(onConfirm).toHaveBeenLastCalledWith(false)
    const del = screen.getByRole('button', { name: /Delete/ })
    await waitFor(() => expect(del.disabled).toBe(false)) // busy until the first confirm finishes
    fireEvent.click(screen.getByRole('checkbox', { name: /Also remove its sale of AED 25.90/ }))
    fireEvent.click(screen.getByRole('button', { name: /Delete/ }))
    expect(onConfirm).toHaveBeenLastCalledWith(true)
  })
})
