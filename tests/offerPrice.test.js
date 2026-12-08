import { describe, expect, it } from 'vitest'
import { bestOffer, offerPrice, storeToday, withOffer } from '../src/lib/offerPrice.js'

const apples = { id: 1, name: 'Apples', category: 'Fruits', price: 10, mrp: 12 }
const store = (discount) => ({ discount, category: null, productId: null })
const cat = (discount, category) => ({ discount, category, productId: null })
const prod = (discount, productId) => ({ discount, category: null, productId })

describe('bestOffer', () => {
  it('matches the product itself, its category, or the whole store', () => {
    expect(bestOffer(apples, [prod(15, 1)])).toBe(15)
    expect(bestOffer(apples, [cat(12, 'Fruits')])).toBe(12)
    expect(bestOffer(apples, [store(5)])).toBe(5)
  })
  it("ignores other products' and other categories' offers", () => {
    expect(bestOffer(apples, [prod(30, 2), cat(25, 'Bakery')])).toBe(0)
  })
  it('takes the biggest when several apply (they never stack)', () => {
    expect(bestOffer(apples, [store(5), cat(20, 'Fruits'), prod(10, 1)])).toBe(20)
  })
})

describe('withOffer', () => {
  it('leaves a product without an offer exactly as it was (no ribbon)', () => {
    expect(withOffer(apples, [cat(20, 'Bakery')])).toBe(apples)
  })
  it('gives the offer price, the normal price and the percent for the ribbon', () => {
    expect(withOffer(apples, [prod(17, 1)])).toEqual({ ...apples, price: 8.3, was: 10, offer: 17 })
  })
  it('rounds to the fils and accepts the database\'s decimal strings', () => {
    expect(offerPrice('7.95', 20)).toBe(6.36)
    expect(offerPrice(9.99, 33)).toBe(6.69)
  })
})

describe('storeToday', () => {
  it("uses the shop's day (Dubai), not the server's", () => {
    // 21:30 UTC on 1 Jan is already 2 Jan in Dubai (UTC+4)
    expect(storeToday(new Date('2026-01-01T21:30:00Z'))).toBe('2026-01-02')
    expect(storeToday(new Date('2026-01-01T10:00:00Z'))).toBe('2026-01-01')
  })
})
