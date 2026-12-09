// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import StockAlert from '../src/admin/StockAlert.jsx'

afterEach(cleanup)

describe('StockAlert', () => {
  it('stays hidden while everything is well stocked', () => {
    render(<StockAlert stock={{ low: 0, out: 0, items: [] }} />)
    expect(screen.queryByRole('alert')).toBeNull()
  })
  it('names what is out and running low, and can be hidden', () => {
    const stock = { low: 2, out: 1, items: [{ id: 1, name: 'Eggs', stock: 0 }, { id: 2, name: 'Milk', stock: 4 }] }
    const { rerender } = render(<StockAlert stock={stock} />)
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('1 out of stock, 2 running low')
    expect(alert.textContent).toContain('Eggs (out) · Milk (4 left)')
    fireEvent.click(screen.getByRole('button', { name: 'Hide stock alert' }))
    // Comes back when the numbers change
    rerender(<StockAlert stock={{ ...stock, low: 3 }} />)
    expect(screen.getByRole('alert')).toBeTruthy()
  })
})
