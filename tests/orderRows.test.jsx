// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import OrderRows from '../src/admin/orders/OrderRows.jsx'

afterEach(cleanup)
const order = (id, status) => ({ id, status, customer: 'Sara', phone: '+971 50 000 0000', total: 15.9, createdAt: '2026-12-08T05:08:00Z', items: [{ id: 1, qty: 1 }] })

describe('OrderRows delete button', () => {
  it('shows on every order, and deletes without opening the order', () => {
    const onOpen = vi.fn()
    const onDelete = vi.fn()
    render(<OrderRows orders={[order(3, 'CANCELLED'), order(1, 'CONFIRMED'), order(2, 'DELIVERED')]} onOpen={onOpen} onDelete={onDelete} />)
    for (const id of [3, 1, 2]) expect(screen.getByRole('button', { name: `Delete order ${id}` })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Delete order 3' }))
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: 3 }))
    expect(onOpen).not.toHaveBeenCalled()
  })
})
