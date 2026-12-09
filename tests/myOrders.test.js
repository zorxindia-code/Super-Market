import { beforeEach, describe, expect, it, vi } from 'vitest'

// Orders of two shoppers; the query's accountId filter decides who sees what
let account
const rows = [
  { id: 2, accountId: 12, status: 'PACKED', createdAt: new Date('2026-12-08T09:00:00Z'), updatedAt: new Date('2026-12-08T10:00:00Z'), address: 'Villa 4', subtotal: '25.55', delivery: '15.00', total: '40.55', items: [{ id: 5, name: 'Apples', qty: 2, price: '7.95' }] },
  { id: 3, accountId: 99, status: 'PENDING', createdAt: new Date(), updatedAt: new Date(), address: 'Elsewhere', subtotal: '5', delivery: '10', total: '15', items: [] },
]
const findMany = vi.fn(async ({ where }) => rows.filter((r) => r.accountId === where.accountId))
vi.mock('../src/server/db.js', () => ({ prisma: { order: { findMany: (...a) => findMany(...a) } } }))
vi.mock('../src/server/accountSession.js', () => ({ getAccount: async () => account }))

const { myOrders } = await import('../src/server/actions/myOrders.js')

beforeEach(() => {
  account = null
  findMany.mockClear()
})

describe('myOrders', () => {
  it('asks a logged-out visitor to log in, and reads nothing', async () => {
    expect(await myOrders()).toEqual({ error: 'Please log in to see your orders.', needLogin: true })
    expect(findMany).not.toHaveBeenCalled()
  })
  it("returns only the shopper's own orders, with status and plain numbers", async () => {
    account = { id: 12, name: 'Sara', email: 'sara@mail.com' }
    const { orders } = await myOrders()
    expect(orders.map((o) => o.id)).toEqual([2])
    expect(orders[0]).toMatchObject({ status: 'PACKED', total: 40.55, delivery: 15, createdAt: '2026-12-08T09:00:00.000Z' })
    expect(orders[0].items[0]).toEqual({ id: 5, name: 'Apples', qty: 2, price: 7.95 })
    expect(findMany.mock.calls[0][0].orderBy).toEqual({ createdAt: 'desc' }) // newest first
  })
})
