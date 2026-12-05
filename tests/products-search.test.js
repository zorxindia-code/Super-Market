import { beforeEach, describe, expect, it, vi } from 'vitest'

// Prisma gives money as Decimal objects (here: anything with a numeric toString)
const dec = (v) => ({ toString: () => String(v), valueOf: () => v })
const findMany = vi.fn(async () => [{ id: 1, name: 'Apple', price: dec(7.95), mrp: dec(9.7) }])
const count = vi.fn(async () => 1)
vi.mock('../src/server/db.js', () => ({
  prisma: { product: { findMany, count }, $transaction: (qs) => Promise.all(qs) },
}))

const { searchProducts } = await import('../src/server/products.js')
const { productsChanged } = await import('../src/server/events.js')
const { clearProductCache } = await import('../src/server/productCache.js')

beforeEach(() => {
  clearProductCache()
  findMany.mockClear()
})

describe('searchProducts', () => {
  it('searches case-insensitively in several fields, with category and paging', async () => {
    const res = await searchProducts({ q: ' apple ', category: 'Fruits', offset: '12', limit: '12', sort: 'new' })
    expect(res).toMatchObject({ items: [{ id: 1, name: 'Apple', price: 7.95, mrp: 9.7 }], total: 1 })
    expect(typeof res.items[0].price).toBe('number') // plain numbers in the JSON
    const args = findMany.mock.calls[0][0]
    expect(args.where.category).toBe('Fruits')
    expect(args.where.OR).toContainEqual({ name: { contains: 'apple', mode: 'insensitive' } })
    expect(args).toMatchObject({ skip: 12, take: 12, orderBy: { id: 'desc' } })
  })
  it('replaces bad input with safe defaults', async () => {
    await searchProducts({ category: 'Nope', limit: '9999', offset: '-5', sort: 'x' })
    const args = findMany.mock.calls[0][0]
    expect(args.where.category).toBeUndefined()
    expect(args).toMatchObject({ skip: 0, take: 12, orderBy: { id: 'asc' } })
  })
  it('answers repeat searches from the cache until the data changes', async () => {
    await searchProducts({ q: 'milk' })
    await searchProducts({ q: 'MILK' })
    expect(findMany).toHaveBeenCalledTimes(1)
    productsChanged()
    await searchProducts({ q: 'milk' })
    expect(findMany).toHaveBeenCalledTimes(2)
  })
  it('falls back to the built-in list when the database is down', async () => {
    findMany.mockRejectedValueOnce(new Error('connection refused'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await searchProducts({ category: 'Dairy & Eggs' })
    expect(res.version).toBe(0)
    expect(res.items.every((p) => p.category === 'Dairy & Eggs')).toBe(true)
  })
})
