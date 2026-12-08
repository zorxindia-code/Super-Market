import { beforeEach, describe, expect, it, vi } from 'vitest'

// Prisma gives money as Decimal objects (here: anything with a numeric toString)
const dec = (v) => ({ toString: () => String(v), valueOf: () => v })
const findMany = vi.fn(async () => [{ id: 1, name: 'Apple', price: dec(7.95), mrp: dec(9.7) }])
const count = vi.fn(async () => 1)
const offers = vi.fn(async () => []) // today's live offers
vi.mock('../src/server/db.js', () => ({
  prisma: { product: { findMany, count }, offer: { findMany: offers }, $transaction: (qs) => Promise.all(qs) },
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
  it('matches one or two letters only at the start of a word in the name', async () => {
    await searchProducts({ q: 'Ea' })
    const args = findMany.mock.calls[0][0]
    expect(args.where.OR).toEqual([
      { name: { startsWith: 'Ea', mode: 'insensitive' } },
      { name: { contains: ' Ea', mode: 'insensitive' } },
    ])
  })
  it('prefix-matches in the built-in list too', async () => {
    findMany.mockRejectedValueOnce(new Error('connection refused'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await searchProducts({ q: 'ap', limit: 48 })
    expect(res.items.length).toBeGreaterThan(0)
    expect(res.items.every((p) => /(^| )ap/.test(p.name.toLowerCase()))).toBe(true)
    expect(res.items.some((p) => p.name === 'Queen Pineapple')).toBe(false) // "ap" inside a word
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
  it('the Offers filter lists only products a live offer covers, and still searches', async () => {
    offers.mockResolvedValueOnce([
      { discount: 10, category: 'Staples', productId: null },
      { discount: 20, category: null, productId: 7 },
    ])
    await searchProducts({ category: 'Offers', q: 'rice' })
    const { where } = findMany.mock.calls[0][0]
    expect(where.AND[0]).toEqual({ OR: [{ id: { in: [7] } }, { category: { in: ['Staples'] } }] })
    expect(where.AND[1].OR).toContainEqual({ name: { contains: 'rice', mode: 'insensitive' } })
  })
  it('a store-wide offer puts every product under Offers', async () => {
    offers.mockResolvedValueOnce([{ discount: 5, category: null, productId: null }])
    await searchProducts({ category: 'Offers' })
    expect(findMany.mock.calls[0][0].where.AND[0]).toEqual({})
  })
  it('falls back to the built-in list when the database is down', async () => {
    findMany.mockRejectedValueOnce(new Error('connection refused'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await searchProducts({ category: 'Dairy & Eggs' })
    expect(res.version).toBe(0)
    expect(res.items.every((p) => p.category === 'Dairy & Eggs')).toBe(true)
  })
})
