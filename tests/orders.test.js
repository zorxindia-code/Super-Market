import { beforeEach, describe, expect, it, vi } from 'vitest'

// An in-memory stand-in for the tables the order touches
let stock
let offers = [] // the live offers (the query's date / active filter is the database's job)
let settings = null // the admin's StoreSettings row (none = the defaults: AED 10, free from AED 100)
const created = []
const tx = {
  offer: { findMany: vi.fn(async () => offers) },
  product: {
    findMany: vi.fn(async ({ where }) =>
      where.id.in.filter((id) => id in stock).map((id) => ({ id, name: `P${id}`, category: 'Fruits', price: '7.95', stock: stock[id] })),
    ),
    updateMany: vi.fn(async ({ where, data }) => {
      if (stock[where.id] < where.stock.gte) return { count: 0 }
      stock[where.id] -= data.stock.decrement
      return { count: 1 }
    }),
  },
  order: { create: vi.fn(async ({ data }) => (created.push(data), { id: created.length })) },
  user: { upsert: vi.fn(async () => ({ id: 7 })) },
  storeSettings: { findUnique: vi.fn(async () => settings) },
}
vi.mock('../src/server/db.js', () => ({
  prisma: {
    // A failed transaction rolls back: restore the stock as it was
    $transaction: async (fn) => {
      const before = { ...stock }
      try { return await fn(tx) } catch (e) { stock = before; throw e }
    },
  },
}))
const { createOrder } = await import('../src/server/orders.js')

const details = { customer: 'Sara', phone: '+971 50 123 4567', address: 'Villa 4, Al Barsha', location: { lat: 25.1, lng: 55.2 } }

beforeEach(() => {
  stock = { 1: 5, 2: 1 }
  offers = []
  settings = null
  created.length = 0
})

describe('createOrder', () => {
  it('prices from the database, merges repeat lines, adds delivery under AED 100 and takes stock', async () => {
    const res = await createOrder({ ...details, items: [{ id: 1, qty: 2 }, { id: 1, qty: 1 }] })
    expect(res).toEqual({ order: { id: 1, total: 33.85 } }) // 3 × 7.95 + 10 delivery
    expect(stock[1]).toBe(2)
    expect(created[0]).toMatchObject({ subtotal: 23.85, delivery: 10, total: 33.85, userId: 7 })
    // The customer is found by phone, with their latest name and address
    expect(tx.user.upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { phone: '+971501234567' }, update: { name: 'Sara', address: 'Villa 4, Al Barsha' } }))
    expect(created[0].items.create).toEqual([{ productId: 1, name: 'P1', category: 'Fruits', price: '7.95', qty: 3 }])
  })
  it("charges today's offer price, the one the shop's card shows", async () => {
    offers = [{ discount: 20, category: 'Fruits', productId: null }, { discount: 10, category: null, productId: null }]
    const res = await createOrder({ ...details, items: [{ id: 1, qty: 2 }] })
    // The bigger offer wins: 7.95 − 20% = 6.36, × 2 = 12.72, + 10 delivery
    expect(created[0].items.create[0].price).toBe(6.36)
    expect(res.order.total).toBe(22.72)
  })
  it('refuses more than is left and leaves every product untouched', async () => {
    const res = await createOrder({ ...details, items: [{ id: 1, qty: 1 }, { id: 2, qty: 2 }] })
    expect(res.error).toBe('Only 1 left of P2.')
    expect(stock).toEqual({ 1: 5, 2: 1 })
    expect(created).toHaveLength(0)
  })
  it('says when a product was removed from the shop', async () => {
    expect((await createOrder({ ...details, items: [{ id: 9, qty: 1 }] })).error).toMatch(/no longer sold/)
  })
  it("charges the admin's delivery rule", async () => {
    settings = { deliveryFee: '4.50', freeDeliveryFrom: '20' }
    expect((await createOrder({ ...details, items: [{ id: 1, qty: 2 }] })).order.total).toBe(20.4) // 15.90 + 4.50
    expect(created[0].delivery).toBe(4.5)
    expect((await createOrder({ ...details, items: [{ id: 1, qty: 3 }] })).order.total).toBe(23.85) // from AED 20: free
  })
  it('keeps charging when the admin turned free delivery off', async () => {
    stock[1] = 50
    settings = { deliveryFee: '10', freeDeliveryFrom: null }
    expect((await createOrder({ ...details, items: [{ id: 1, qty: 20 }] })).order.total).toBe(169) // 159 + 10
  })
  it('records the logged-in shopper who placed it', async () => {
    await createOrder({ ...details, items: [{ id: 1, qty: 1 }] }, { accountId: 12 })
    expect(created[0].accountId).toBe(12)
  })
  it('keeps the spot pinned on the map, needs one, and refuses one that is not on Earth', async () => {
    await createOrder({ ...details, items: [{ id: 1, qty: 1 }], location: { lat: 25.0772, lng: 55.1394 } })
    expect(created[0]).toMatchObject({ lat: 25.0772, lng: 55.1394 })
    const none = await createOrder({ ...details, items: [{ id: 1, qty: 1 }], location: undefined })
    expect(none.fields).toEqual({ location: 'Please pin your delivery location on the map' })
    const bad = await createOrder({ ...details, items: [{ id: 1, qty: 1 }], location: { lat: 95, lng: 'x' } })
    expect(Object.keys(bad.fields)).toEqual(['location.lat', 'location.lng'])
  })
  it('checks the customer details and the cart', async () => {
    const res = await createOrder({ customer: 'S', phone: 'call me', address: '', items: [] })
    expect(Object.keys(res.fields)).toEqual(expect.arrayContaining(['customer', 'phone', 'address', 'items', 'location']))
  })
})
