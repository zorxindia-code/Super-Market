// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import StatusTracker from '../src/components/orders/StatusTracker.jsx'

afterEach(cleanup)
const current = () => screen.getByRole('listitem', { current: 'step' }).textContent

describe('StatusTracker', () => {
  it('marks the step the order is at', () => {
    render(<StatusTracker status="PACKED" />)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Placed', 'Confirmed', 'Packed', 'On the way', 'Delivered'])
    expect(current()).toBe('Packed')
  })
  it('starts at Placed and ends at Delivered', () => {
    const { rerender } = render(<StatusTracker status="PENDING" />)
    expect(current()).toBe('Placed')
    rerender(<StatusTracker status="OUT_FOR_DELIVERY" />)
    expect(current()).toBe('On the way')
    rerender(<StatusTracker status="DELIVERED" />)
    expect(current()).toBe('Delivered')
  })
  it('shows a cancelled order as cancelled, without the steps', () => {
    render(<StatusTracker status="CANCELLED" />)
    expect(screen.getByText(/was cancelled/)).toBeTruthy()
    expect(screen.queryByRole('list')).toBeNull()
  })
})
