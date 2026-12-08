import { beforeEach, describe, expect, it, vi } from 'vitest'
import { phoneKey } from '../src/lib/phone.js'

// In-memory stock plus what got saved, enough for the counter sale and purchase transactions
let stock
const saved = { sales: [], purchases: [], users: [] }
const tx = {
  offer: { findMany: vi.fn(async () => []) }, // no offers running: normal prices
  product: {
    findMany: vi.fn(async ({ where }) =>
      where.id.in.filter((id) => id in stock).map((id) => ({ id, name: `P${id}`, category: 'Fruits', price: '2.50', stock: stock[id] })),
    ),
    updateMany: vi.fn(async ({ where, data }) => {
      if (stock[where.id] < where.stock.gte) return { count: 0 }
      stock[where.id] -= data.stock.decrement
      return { count: 1 }
    }),
    update: vi.fn(async ({ where, data }) => { stock[where.id] += data.stock.increment }),
  },
  user: { upsert: vi.fn(async (args) => (saved.users.push(args), { id: 4 })) },
  sale: { create: vi.fn(async ({ data }) => (saved.sales.push(data), { id: 1, ...data, createdAt: new Date(), user: null, delivery: 0, items: data.items.create })) },
  purchase: { create: vi.fn(async ({ data }) => (saved.purchases.push(data), { id: 1, ...data, createdAt: new Date(), items: data.items.create })) },
}
vi.mock('../src/server/db.js', () => ({
  prisma: {
    $transaction: async (fn) => {
      const before = { ...stock }
      try { return await fn(tx) } catch (e) { stock = before; throw e }
    },
  },
}))
const { createCounterSale } = await import('../src/server/counterSales.js')
const { createPurchase } = await import('../src/server/purchases.js')

beforeEach(() => {
  stock = { 1: 10, 2: 1 }
  for (const k in saved) saved[k].length = 0
})

describe('phoneKey', () => {
  it('spells one number one way', () => {
    expect(phoneKey('+971 50 123-4567')).toBe('+971501234567')
    expect(phoneKey('(050) 123 4567')).toBe('0501234567')
  })
})

describe('createCounterSale', () => {
  it('takes the stock and records a counter sale priced from the database', async () => {
    const res = await createCounterSale({ items: [{ id: 1, qty: 3 }], payment: 'CARD' })
    expect(res.sale.total).toBe(7.5)
    expect(stock[1]).toBe(7)
    expect(saved.sales[0]).toMatchObject({ channel: 'COUNTER', payment: 'CARD', total: 7.5, userId: undefined })
    expect(saved.users).toHaveLength(0) // no phone, no customer
  })
  it('saves the customer when a phone number is given', async () => {
    await createCounterSale({ items: [{ id: 1, qty: 1 }], payment: 'CASH', customer: 'Ali', phone: '050 111 2222' })
    expect(saved.users[0].where).toEqual({ phone: '0501112222' })
    expect(saved.sales[0].userId).toBe(4)
  })
  it('refuses more than is on the shelf and changes nothing', async () => {
    const res = await createCounterSale({ items: [{ id: 1, qty: 1 }, { id: 2, qty: 5 }], payment: 'CASH' })
    expect(res.error).toBe('Only 1 left of P2.')
    expect(stock).toEqual({ 1: 10, 2: 1 })
    expect(saved.sales).toHaveLength(0)
  })
  it('asks for a phone number when a name is given', async () => {
    const res = await createCounterSale({ items: [{ id: 1, qty: 1 }], payment: 'CASH', customer: 'Ali' })
    expect(res.fields.phone).toMatch(/phone/)
  })
})

describe('createPurchase', () => {
  it('adds every line to the stock and saves the cost', async () => {
    const res = await createPurchase({ supplier: 'Al Ain Farms', items: [{ id: 1, qty: 20, cost: '1.255' }, { id: 2, qty: 4, cost: 3 }] })
    expect(stock).toEqual({ 1: 30, 2: 5 })
    expect(res.purchase.total).toBe(37.2) // 20 × 1.26 + 4 × 3
    expect(saved.purchases[0].supplier).toBe('Al Ain Farms')
    expect(saved.purchases[0].invoiceNo).toBeUndefined()
  })
  it('refuses a deleted product and changes nothing', async () => {
    const res = await createPurchase({ supplier: 'Al Ain Farms', items: [{ id: 1, qty: 5, cost: 1 }, { id: 9, qty: 1, cost: 1 }] })
    expect(res.error).toMatch(/deleted/)
    expect(stock).toEqual({ 1: 10, 2: 1 })
  })
  it('checks the supplier, quantities and costs', async () => {
    const res = await createPurchase({ supplier: 'x', items: [{ id: 1, qty: 0, cost: 0 }] })
    expect(Object.keys(res.fields)).toEqual(expect.arrayContaining(['supplier', 'items.0.qty', 'items.0.cost']))
  })
})
