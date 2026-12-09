// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { CartProvider, capQty, useCart } from '../src/context/CartContext.jsx'

afterEach(cleanup)
const cart = () => renderHook(() => useCart(), { wrapper: CartProvider }).result
const apples = { id: 1, name: 'Apples', price: 7.95, stock: 2 }
const qty = (r) => r.current.items[0]?.qty

describe('cart and stock', () => {
  it('never holds more than the stock', () => {
    const r = cart()
    act(() => { r.current.add(apples); r.current.add(apples); r.current.add(apples) })
    expect(qty(r)).toBe(2)
    act(() => r.current.setQty(1, 5))
    expect(qty(r)).toBe(2)
  })
  it('still lets the shopper lower the quantity or remove it', () => {
    const r = cart()
    act(() => { r.current.add(apples); r.current.add(apples) })
    act(() => r.current.setQty(1, 1))
    expect(qty(r)).toBe(1)
    act(() => r.current.setQty(1, 0))
    expect(r.current.items).toHaveLength(0)
  })
  it('does not add a product that is out of stock', () => {
    const r = cart()
    act(() => r.current.add({ ...apples, stock: 0 }))
    expect(r.current.items).toHaveLength(0)
  })
  it('capQty leaves the quantity alone when the stock is unknown', () => {
    expect(capQty(7, undefined)).toBe(7)
    expect(capQty(7, 3)).toBe(3)
  })
})
