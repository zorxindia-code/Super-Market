// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { CartProvider } from '../src/context/CartContext.jsx'
import ProductCard from '../src/components/ProductCard.jsx'

afterEach(cleanup)
const apples = { id: 1, name: 'Shimla Red Apples', unit: '1 kg', price: 7.95, mrp: 9.7, category: 'Fruits', image: 'x', stock: 5 }
const struck = (product) => {
  const { container } = render(<CartProvider><ProductCard product={product} /></CartProvider>)
  return container.querySelector('.line-through')?.textContent ?? null
}

describe('ProductCard crossed-out price', () => {
  it('is not shown for a product without an offer, even if its MRP is higher', () => {
    expect(struck(apples)).toBeNull()
  })
  it('shows the normal price crossed out during an offer', () => {
    expect(struck({ ...apples, offer: 10, was: 7.95, price: 7.16 })).toBe('AED 7.95')
  })
})

describe('ProductCard out of stock', () => {
  it('says "Out of stock" and offers no add button at 0', () => {
    const { getAllByText, queryByRole } = render(<CartProvider><ProductCard product={{ ...apples, stock: 0 }} /></CartProvider>)
    expect(getAllByText('Out of stock').length).toBeGreaterThan(0)
    expect(queryByRole('button', { name: /Add .* to cart/ })).toBeNull()
  })
  it('keeps the add button while any is left', () => {
    const { queryByText, getByRole } = render(<CartProvider><ProductCard product={{ ...apples, stock: 1 }} /></CartProvider>)
    expect(queryByText('Out of stock')).toBeNull()
    expect(getByRole('button', { name: 'Add Shimla Red Apples to cart' })).toBeTruthy()
  })
})
