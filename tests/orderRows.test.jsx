// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import OrderRows from '../src/admin/orders/OrderRows.jsx'

afterEach(cleanup)
const order = (id, status) => ({ id, status, customer: 'Sara', phone: '+971 50 000 0000', total: 15.9, createdAt: '2026-12-08T05:08:00Z', items: [{ id: 1, qty: 1 }] })

describe('OrderRows delete button', () => {
  it('shows only on cancelled orders, and deletes without opening the order', () => {
    const onOpen = vi.fn()
    const onDelete = vi.fn()
    render(<OrderRows orders={[order(3, 'CANCELLED'), order(1, 'CONFIRMED')]} onOpen={onOpen} onDelete={onDelete} />)
    expect(screen.getByRole('button', { name: 'Delete order 3' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Delete order 1' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Delete order 3' }))
    expect(onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: 3 }))
    expect(onOpen).not.toHaveBeenCalled()
  })
})
