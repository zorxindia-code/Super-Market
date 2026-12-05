import { beforeEach, describe, expect, it, vi } from 'vitest'

// In-memory categories, products and order lines (by category name)
let cats, products, lines
const rename = (list) => vi.fn(async ({ where, data }) => {
  let count = 0
  for (const row of list()) if (row.category === where.category) (row.category = data.category, count++)
  return { count }
})
const db = {
  category: {
    findMany: vi.fn(async () => cats.map((name) => ({ name }))),
    findFirst: vi.fn(async ({ where }) => {
      const hit = cats.find((n) => n.toLowerCase() === where.name.equals.toLowerCase() && n !== where.NOT.name)
      return hit ? { name: hit } : null
    }),
    updateMany: vi.fn(async ({ where, data }) => {
      const i = cats.indexOf(where.name)
      if (i < 0) return { count: 0 }
      cats[i] = data.name
      return { count: 1 }
    }),
    deleteMany: vi.fn(async ({ where }) => {
      const i = cats.indexOf(where.name)
      if (i < 0) return { count: 0 }
      cats.splice(i, 1)
      return { count: 1 }
    }),
  },
  product: {
    updateMany: rename(() => products),
    groupBy: vi.fn(async () => []),
    count: vi.fn(async ({ where }) => products.filter((p) => p.category === where.category).length),
  },
  orderItem: { updateMany: rename(() => lines) },
}
db.$transaction = (fn) => fn(db)
vi.mock('../src/server/db.js', () => ({ prisma: db }))
vi.mock('../src/server/session.js', () => ({ getAdmin: async () => ({ email: 'a@b.c' }) }))
vi.mock('next/cache', () => ({ refresh: () => {} }))

const { deleteCategory, renameCategory } = await import('../src/server/actions/categories.js')

beforeEach(() => {
  cats = ['Fruits', 'Bakery']
  products = [{ category: 'Fruits' }, { category: 'Bakery' }]
  lines = [{ category: 'Fruits' }]
})

describe('renameCategory', () => {
  it('renames the category and moves its products and past order lines', async () => {
    const res = await renameCategory('Fruits', '  Fresh   Fruits ')
    expect(res.name).toBe('Fresh Fruits')
    expect(cats).toEqual(['Fresh Fruits', 'Bakery'])
    expect(products.map((p) => p.category)).toEqual(['Fresh Fruits', 'Bakery'])
    expect(lines[0].category).toBe('Fresh Fruits')
  })
  it('refuses a name another category has, ignoring capitals', async () => {
    expect((await renameCategory('Fruits', 'bakery')).error).toBe('“Bakery” already exists')
    expect(cats).toEqual(['Fruits', 'Bakery'])
  })
  it('lets a category change only its own capitals', async () => {
    expect((await renameCategory('Fruits', 'FRUITS')).name).toBe('FRUITS')
  })
  it('checks the new name and that the category still exists', async () => {
    expect((await renameCategory('Fruits', 'x')).error).toMatch(/2 characters/)
    expect((await renameCategory('Gone', 'Frozen')).error).toBe('That category no longer exists')
  })
})

describe('deleteCategory', () => {
  it('refuses while a product still uses it, and keeps the category', async () => {
    const res = await deleteCategory('Fruits')
    expect(res.error).toBe('1 product uses “Fruits”. Move them to another category first.')
    expect(db.category.deleteMany).not.toHaveBeenCalled()
    expect(cats).toEqual(['Fruits', 'Bakery'])
  })
  it('counts every product using it', async () => {
    products.push({ category: 'Fruits' }, { category: 'Fruits' })
    expect((await deleteCategory('Fruits')).error).toBe('3 products use “Fruits”. Move them to another category first.')
    expect(cats).toEqual(['Fruits', 'Bakery'])
  })
  it('deletes one no product uses', async () => {
    cats.push('Frozen')
    expect((await deleteCategory('Frozen')).error).toBeUndefined()
    expect(cats).toEqual(['Fruits', 'Bakery'])
  })
  it('reports a category that is already gone', async () => {
    expect((await deleteCategory('Gone')).error).toBe('That category no longer exists')
  })
})
