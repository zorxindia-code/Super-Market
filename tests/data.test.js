import { describe, expect, it } from 'vitest'
import { CATEGORIES, PRODUCTS, discount, formatPrice } from '../src/data/products.js'
import { img } from '../src/data/images.js'

describe('discount', () => {
  it('is the rounded percentage off the MRP', () => {
    expect(discount({ price: 180, mrp: 220 })).toBe(18)
    expect(discount({ price: 75, mrp: 100 })).toBe(25)
    expect(discount({ price: 7.95, mrp: 9.7 })).toBe(18)
  })
  it('is 0 when there is no saving', () => {
    expect(discount({ price: 100, mrp: 100 })).toBe(0)
    expect(discount({ price: 120, mrp: 100 })).toBe(0)
  })
})

describe('formatPrice', () => {
  it('shows dirhams with 2 decimals', () => {
    expect(formatPrice(7.5)).toBe('AED 7.50')
    expect(formatPrice(1234)).toBe('AED 1,234.00')
    expect(formatPrice('15.35')).toBe('AED 15.35') // Decimal values from the database arrive as strings in JSON
  })
})

describe('img', () => {
  it('builds an Unsplash URL from a photo id', () => {
    expect(img('123-abc', 400, 300)).toBe('https://images.unsplash.com/photo-123-abc?auto=format&fit=crop&w=400&h=300&q=75')
  })
  it('leaves full URLs and uploaded paths alone', () => {
    expect(img('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg')
    expect(img('/uploads/x.png', 400)).toBe('/uploads/x.png')
  })
})

describe('built-in catalogue', () => {
  it('only uses known categories and never sells above MRP', () => {
    const names = CATEGORIES.map((c) => c.name)
    for (const p of PRODUCTS) {
      expect(names).toContain(p.category)
      expect(p.mrp).toBeGreaterThanOrEqual(p.price)
    }
  })
})
