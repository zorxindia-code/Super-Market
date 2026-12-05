import { describe, expect, it, vi } from 'vitest'

vi.mock('../src/server/db.js', () => ({ prisma: {} }))
const { summarize, uaeDay } = await import('../src/server/sales.js')
const { niceMax } = await import('../src/admin/dashboard/SalesChart.jsx')

const now = new Date('2026-12-05T10:00:00Z') // 14:00 in the UAE
const item = (o) => ({ productId: 1, name: 'Apples', category: 'Fruits', price: '7.95', qty: 1, ...o })
const products = [
  { id: 1, name: 'Apples', unit: '1 kg', image: 'a', category: 'Fruits', price: '7.95', stock: 0 },
  { id: 2, name: 'Milk', unit: '1 L', image: 'm', category: 'Dairy & Eggs', price: '3.00', stock: 8 },
  { id: 3, name: 'Rice', unit: '5 kg', image: 'r', category: 'Staples', price: '20.10', stock: 40 },
]

describe('summarize', () => {
  it('buckets orders by UAE day, not UTC', () => {
    expect(uaeDay('2026-12-04T21:30:00Z')).toBe('2026-12-05') // 01:30 next day in Dubai
    const res = summarize([{ total: '10.00', createdAt: new Date('2026-12-04T21:30:00Z'), items: [] }], products, now)
    expect(res.sales.daily).toHaveLength(14)
    expect(res.sales.daily.at(-1)).toEqual({ day: '2026-12-05', revenue: 10, orders: 1 })
    expect(res.sales.today).toBe(10)
  })
  it('adds money in fils, ranks top sellers and categories', () => {
    const orders = [
      { total: '0.10', createdAt: now, items: [item({ qty: 2 }), item({ productId: 2, name: 'Milk', category: 'Dairy & Eggs', price: '0.10' })] },
      { total: '0.20', createdAt: now, items: [item({ productId: null, name: 'Old thing', category: 'Bakery', price: '0.20' })] },
    ]
    const { sales } = summarize(orders, products, now)
    expect(sales.revenue).toBe(0.3) // not 0.30000000000000004
    expect(sales.avgOrder).toBe(0.15)
    expect(sales.itemsSold).toBe(4)
    expect(sales.top.map((t) => t.name)).toEqual(['Apples', 'Old thing', 'Milk'])
    expect(sales.top[0]).toEqual({ name: 'Apples', qty: 2, revenue: 15.9 })
    expect(sales.byCategory[0]).toEqual({ name: 'Fruits', value: 15.9 })
  })
  it('reports stock: totals, value, and low items emptiest first', () => {
    const { stock, sales } = summarize([], products, now)
    expect(sales).toMatchObject({ revenue: 0, orders: 0, avgOrder: 0, top: [] })
    expect(stock).toMatchObject({ units: 48, value: 828, soldOut: 1, lowCount: 2 })
    expect(stock.low.map((p) => p.name)).toEqual(['Apples', 'Milk'])
    expect(stock.byCategory[0]).toEqual({ name: 'Staples', value: 40 })
  })
})

describe('niceMax', () => {
  it('rounds the axis up to a 1/2/5 step', () => {
    expect(niceMax(0)).toBe(4)
    expect(niceMax(37)).toBe(40)
    expect(niceMax(130)).toBe(200)
    expect(niceMax(7.5)).toBe(8)
  })
})
