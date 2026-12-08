import { beforeEach, describe, expect, it, vi } from 'vitest'

// In-memory offers, plus the categories and products an offer may point at
let offers, nextId, admin
const db = {
  offer: {
    findMany: vi.fn(async () => offers.map((o) => ({ ...o, product: null }))),
    create: vi.fn(async ({ data }) => (offers.push({ id: nextId++, ...data }), offers.at(-1))),
    updateMany: vi.fn(async ({ where, data }) => {
      const o = offers.find((x) => x.id === where.id)
      if (!o) return { count: 0 }
      Object.assign(o, data)
      return { count: 1 }
    }),
    deleteMany: vi.fn(async ({ where }) => {
      const before = offers.length
      offers = offers.filter((x) => x.id !== where.id)
      return { count: before - offers.length }
    }),
  },
  category: { findMany: vi.fn(async () => [{ name: 'Fruits' }, { name: 'Bakery' }]) },
  product: { findUnique: vi.fn(async ({ where }) => (where.id === 7 ? { id: 7 } : null)) },
}
vi.mock('../src/server/db.js', () => ({ prisma: db }))
vi.mock('../src/server/session.js', () => ({ getAdmin: async () => admin }))

const { deleteOffer, saveOffer } = await import('../src/server/actions/offers.js')

const form = (fields) => {
  const f = new FormData()
  for (const [k, v] of Object.entries(fields)) f.append(k, v)
  return f
}
const good = { title: 'Weekend deal', description: '', discount: '15', target: 'store', startsAt: '2026-12-10', endsAt: '2026-12-12', active: 'true' }

beforeEach(() => {
  admin = { email: 'a@b.c' }
  nextId = 2
  offers = [{ id: 1, title: 'Old', description: null, discount: 10, category: null, productId: null, startsAt: new Date('2026-12-01'), endsAt: new Date('2026-12-05'), active: true }]
})

describe('saveOffer', () => {
  it('adds a store-wide offer and returns the list with plain dates', async () => {
    const res = await saveOffer(form(good))
    expect(res.error).toBeUndefined()
    expect(offers).toHaveLength(2)
    expect(offers[1]).toMatchObject({ title: 'Weekend deal', description: null, discount: 15, category: null, productId: null, active: true })
    expect(res.offers.find((o) => o.id === 2)).toMatchObject({ startsAt: '2026-12-10', endsAt: '2026-12-12' })
  })
  it('keeps only the category or product the target asks for', async () => {
    await saveOffer(form({ ...good, target: 'category', category: 'Fruits', productId: '7' }))
    expect(offers[1]).toMatchObject({ category: 'Fruits', productId: null })
    await saveOffer(form({ ...good, target: 'product', category: 'Fruits', productId: '7' }))
    expect(offers[2]).toMatchObject({ category: null, productId: 7 })
  })
  it('edits an existing offer', async () => {
    const res = await saveOffer(form({ ...good, id: '1', discount: '25', active: 'false' }))
    expect(res.error).toBeUndefined()
    expect(offers[0]).toMatchObject({ title: 'Weekend deal', discount: 25, active: false })
  })
  it('flags bad fields and saves nothing', async () => {
    const res = await saveOffer(form({ ...good, title: 'x', discount: '95', endsAt: '2026-12-01' }))
    expect(Object.keys(res.fields)).toEqual(expect.arrayContaining(['title', 'discount', 'endsAt']))
    expect(db.offer.create).not.toHaveBeenCalled()
  })
  it('needs the category or product it points at to exist', async () => {
    expect((await saveOffer(form({ ...good, target: 'category' }))).fields.category).toBe('Pick a category')
    expect((await saveOffer(form({ ...good, target: 'category', category: 'Frozen' }))).fields.category).toBe('That category no longer exists')
    expect((await saveOffer(form({ ...good, target: 'product', productId: '9' }))).fields.productId).toBe('That product no longer exists')
    expect(offers).toHaveLength(1)
  })
  it('reports an offer that is already gone', async () => {
    expect((await saveOffer(form({ ...good, id: '42' }))).error).toBe('That offer no longer exists')
  })
  it('refuses without an admin session', async () => {
    admin = null
    expect((await saveOffer(form(good))).unauthorized).toBe(true)
    expect(offers).toHaveLength(1)
  })
})

describe('deleteOffer', () => {
  it('deletes the offer and returns what is left', async () => {
    const res = await deleteOffer(1)
    expect(res.offers).toEqual([])
    expect(offers).toEqual([])
  })
  it('reports an unknown or already deleted offer', async () => {
    expect((await deleteOffer('abc')).error).toBe('Unknown offer')
    expect((await deleteOffer(42)).error).toBe('That offer no longer exists')
  })
  it('refuses without an admin session', async () => {
    admin = null
    expect((await deleteOffer(1)).unauthorized).toBe(true)
    expect(offers).toHaveLength(1)
  })
})
