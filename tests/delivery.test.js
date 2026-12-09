import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_DELIVERY, deliveryFee, deliveryNote } from '../src/data/delivery.js'

let row = null
vi.mock('../src/server/db.js', () => ({ prisma: { storeSettings: { findUnique: async () => row, upsert: vi.fn() } } }))
const { deliverySchema, getDelivery } = await import('../src/server/storeSettings.js')

describe('deliveryFee', () => {
  it('charges under the free amount, not from it, and never on an empty cart', () => {
    const rule = { fee: 7.5, freeFrom: 50 }
    expect(deliveryFee(49.99, rule)).toBe(7.5)
    expect(deliveryFee(50, rule)).toBe(0)
    expect(deliveryFee(0, rule)).toBe(0)
  })
  it('always charges when free delivery is off, and the old defaults still hold', () => {
    expect(deliveryFee(5000, { fee: 10, freeFrom: null })).toBe(10)
    expect(deliveryFee(99, DEFAULT_DELIVERY)).toBe(10)
    expect(deliveryFee(100)).toBe(0)
  })
})

describe('deliveryNote', () => {
  it('words the rule for the banner', () => {
    expect(deliveryNote({ fee: 10, freeFrom: 100 })).toBe('Free delivery over AED 100')
    expect(deliveryNote({ fee: 0, freeFrom: null })).toBe('Free delivery')
    expect(deliveryNote({ fee: 7.5, freeFrom: null })).toBe('Delivery AED 7.50')
  })
})

describe('delivery settings', () => {
  it('reads the defaults until the admin saves, then the saved amounts', async () => {
    row = null
    expect(await getDelivery()).toEqual(DEFAULT_DELIVERY)
    row = { deliveryFee: '12.50', freeDeliveryFrom: null }
    expect(await getDelivery()).toEqual({ fee: 12.5, freeFrom: null })
  })
  it('accepts amounts in fils, an empty free amount as never free, and refuses the rest', () => {
    expect(deliverySchema.parse({ fee: '0', freeFrom: '' })).toEqual({ fee: 0, freeFrom: null })
    expect(deliverySchema.parse({ fee: '7.5', freeFrom: '150' })).toEqual({ fee: 7.5, freeFrom: 150 })
    const bad = deliverySchema.safeParse({ fee: '', freeFrom: '-5' })
    expect(bad.error.issues.map((i) => i.path[0])).toEqual(['fee', 'freeFrom'])
    expect(deliverySchema.safeParse({ fee: '1.005', freeFrom: '' }).success).toBe(false)
  })
})
