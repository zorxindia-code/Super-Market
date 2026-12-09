// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import PaymentChoice from '../src/components/cart/PaymentChoice.jsx'
import OrderCard from '../src/components/orders/OrderCard.jsx'
import { paymentLabel, paymentShort } from '../src/data/payment.js'

afterEach(cleanup)
const order = (over) => ({ id: 7, status: 'PENDING', createdAt: '2026-12-08T09:00:00Z', total: 30, delivery: 10, address: 'Villa 4', items: [{ id: 1, name: 'Apples', qty: 2, price: 10 }], paymentMethod: 'CASH', paidAt: null, refundedAt: null, ...over })

describe('PaymentChoice', () => {
  it('offers cash and card, and switches', () => {
    const onChange = vi.fn()
    render(<PaymentChoice value="CASH" onChange={onChange} cardOn />)
    expect(screen.getByRole('radio', { name: /Cash on delivery/ }).checked).toBe(true)
    fireEvent.click(screen.getByRole('radio', { name: /Pay by card/ }))
    expect(onChange).toHaveBeenCalledWith('CARD')
  })
  it('keeps card off until Stripe is set up', () => {
    render(<PaymentChoice value="CASH" onChange={() => {}} cardOn={false} />)
    expect(screen.getByRole('radio', { name: /Pay by card/ }).disabled).toBe(true)
    expect(screen.getByText('Not available yet')).toBeTruthy()
  })
})

describe('payment on the order', () => {
  it('names how each order is paid', () => {
    expect(paymentLabel(order())).toBe('Cash on delivery')
    expect(paymentLabel(order({ paymentMethod: 'CARD', paidAt: 'x' }))).toBe('Paid by card')
    expect(paymentLabel(order({ paymentMethod: 'CARD', paidAt: 'x', status: 'CANCELLED', refundedAt: 'y' }))).toBe('Card payment refunded')
    expect(paymentShort(order({ paymentMethod: 'CARD', paidAt: 'x' }))).toBe('Card · paid')
  })
  it('shows an unfinished card payment with Complete payment instead of the steps', async () => {
    const onPay = vi.fn(async () => ({ error: 'The time to pay ran out' }))
    render(<OrderCard order={order({ paymentMethod: 'CARD' })} onPay={onPay} onCancel={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText('Awaiting payment')).toBeTruthy()
    expect(screen.queryByRole('list', { name: /progress/i })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Complete payment/ }))
    expect(onPay).toHaveBeenCalledWith(7)
    expect(await screen.findByText('The time to pay ran out')).toBeTruthy()
  })
  it('shows a paid card order like any other, marked as paid', () => {
    render(<OrderCard order={order({ paymentMethod: 'CARD', paidAt: '2026-12-08T09:01:00Z' })} onCancel={vi.fn()} onDelete={vi.fn()} />)
    expect(screen.getByText(/Paid by card/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Complete payment/ })).toBeNull()
  })
})
