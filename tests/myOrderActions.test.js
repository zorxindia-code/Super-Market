import { beforeEach, describe, expect, it, vi } from 'vitest'

// Two shoppers' orders and the stock; every query must name the shopper (accountId)
let account, orders, stock
const match = (o, w) => o.id === w.id && o.accountId === w.accountId
  && (!w.status || (w.status.in ? w.status.in.includes(o.status) : o.status === w.status))
  && (!('customerHiddenAt' in w) || o.customerHiddenAt === w.customerHiddenAt)
const order = {
  updateMany: vi.fn(async ({ where, data }) => {
    const o = orders.find((x) => match(x, where))
    return o ? (Object.assign(o, data), { count: 1 }) : { count: 0 }
  }),
  findFirst: vi.fn(async ({ where }) => orders.find((x) => match(x, where)) ?? null),
}
const tx = {
  order,
  orderItem: { findMany: async ({ where }) => orders.find((o) => o.id === where.orderId).items },
  product: { updateMany: vi.fn(async ({ where, data }) => ((stock[where.id] += data.stock.increment), { count: 1 })) },
}
vi.mock('../src/server/db.js', () => ({ prisma: { order, $transaction: (fn) => fn(tx) } }))
vi.mock('../src/server/accountSession.js', () => ({ getAccount: async () => account }))
vi.mock('../src/server/events.js', () => ({ productsChanged: vi.fn() }))
const afterCancel = vi.fn(async () => ({}))
vi.mock('../src/server/paymentSettle.js', () => ({ afterCancel: (...x) => afterCancel(...x) }))
vi.mock('../src/server/payments.js', () => ({ sweepUnpaid: async () => {} }))

const { cancelMyOrder, deleteMyOrder } = await import('../src/server/actions/myOrders.js')

beforeEach(() => {
  account = { id: 12, name: 'Sara', email: 'sara@mail.com' }
  stock = { 7: 5 }
  orders = [
    { id: 1, accountId: 12, status: 'PENDING', customerHiddenAt: null, items: [{ productId: 7, qty: 2 }, { productId: null, qty: 1 }] },
    { id: 2, accountId: 12, status: 'CONFIRMED', customerHiddenAt: null, items: [] },
    { id: 3, accountId: 12, status: 'DELIVERED', customerHiddenAt: null, items: [] },
    { id: 4, accountId: 99, status: 'PENDING', customerHiddenAt: null, items: [{ productId: 7, qty: 1 }] },
  ]
})

describe('cancelMyOrder', () => {
  it('cancels a pending order and puts its items back on the shelf', async () => {
    expect(await cancelMyOrder(1)).toEqual({ cancelled: 1 })
    expect(orders[0].status).toBe('CANCELLED')
    expect(stock[7]).toBe(7)
    expect(afterCancel).toHaveBeenCalledWith(1) // a card payment would be refunded
  })
  it('refuses once the shop has confirmed it, or when it is already cancelled', async () => {
    expect((await cancelMyOrder(2)).error).toMatch(/already confirmed/)
    await cancelMyOrder(1)
    expect((await cancelMyOrder(1)).error).toMatch(/already cancelled/)
    expect(stock[7]).toBe(7) // restocked once only
  })
  it("never touches another shopper's order, and needs a login", async () => {
    expect(await cancelMyOrder(4)).toEqual({ error: 'Order not found' })
    expect(orders[3].status).toBe('PENDING')
    account = null
    expect((await cancelMyOrder(1)).needLogin).toBe(true)
  })
})

describe('deleteMyOrder', () => {
  it('hides a delivered or cancelled order from My Orders only', async () => {
    expect(await deleteMyOrder(3)).toEqual({ hidden: 3 })
    expect(orders[2]).toMatchObject({ status: 'DELIVERED', customerHiddenAt: expect.any(Date) })
    expect((await deleteMyOrder(3)).error).toBe('Order not found') // already gone
  })
  it('refuses an open order, and anyone else’s', async () => {
    expect((await deleteMyOrder(1)).error).toMatch(/Only cancelled or delivered/)
    expect((await deleteMyOrder(4)).error).toBe('Order not found')
    expect(orders[0].customerHiddenAt).toBeNull()
  })
})
