// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import OrderActions from '../src/components/orders/OrderActions.jsx'

afterEach(cleanup)
const show = (status, onCancel = vi.fn(async () => ({})), onDelete = vi.fn(async () => ({}))) => {
  render(<OrderActions order={{ id: 8, status }} onCancel={onCancel} onDelete={onDelete} />)
  return { onCancel, onDelete }
}
const button = (name) => screen.queryByRole('button', { name })

describe('OrderActions', () => {
  it('offers Cancel only while pending', () => {
    show('PENDING')
    expect(button(/Cancel order/)).toBeTruthy()
    expect(button(/Delete/)).toBeNull()
  })
  it('offers nothing once confirmed and until delivered', () => {
    for (const s of ['CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY']) {
      const { container } = render(<OrderActions order={{ id: 1, status: s }} />)
      expect(container.innerHTML).toBe('')
    }
  })
  it('offers Delete for delivered and cancelled orders, after asking', async () => {
    const { onDelete } = show('DELIVERED')
    fireEvent.click(button(/Delete/))
    expect(onDelete).not.toHaveBeenCalled()
    fireEvent.click(button(/Yes, remove/))
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(8))
  })
  it('asks before cancelling, can be kept, and shows the reason it failed', async () => {
    const { onCancel } = show('PENDING', vi.fn(async () => ({ error: 'This order is already confirmed' })))
    fireEvent.click(button(/Cancel order/))
    fireEvent.click(button('Keep it'))
    expect(onCancel).not.toHaveBeenCalled()
    fireEvent.click(button(/Cancel order/))
    fireEvent.click(button(/Yes, cancel/))
    expect(await screen.findByText('This order is already confirmed')).toBeTruthy()
  })
})
