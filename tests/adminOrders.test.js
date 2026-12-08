import { beforeEach, describe, expect, it, vi } from 'vitest'

// In-memory orders and stock, enough for setOrderStatus' transaction
let orders
let stock
const sales = []
const tx = {
  order: {
    findUnique: vi.fn(async ({ where, select }) => {
      const o = orders[where.id]
      if (!o) return null
      // The status check asks without the id; the reply after the change asks for the whole order
      return select.id ? full(o) : { ...full(o), userId: 3 }
    }),
    updateMany: vi.fn(async ({ where, data }) => {
      const o = orders[where.id]
      if (!o || o.status !== where.status) return { count: 0 }
      o.status = data.status
      return { count: 1 }
    }),
  },
  sale: { create: vi.fn(async ({ data }) => (sales.push(data), { id: sales.length })) },
  product: {
    updateMany: vi.fn(async ({ where, data }) => {
      stock[where.id] += data.stock.increment
      return { count: 1 }
    }),
  },
}
const full = (o) => ({
  id: o.id, status: o.status, customer: 'Sara', phone: '0501234567', address: 'Dubai Marina',
  subtotal: '15.90', delivery: '0', total: '15.90', createdAt: new Date(), updatedAt: new Date(),
  items: o.items.map((i, k) => ({ id: k + 1, name: `P${i.productId}`, category: 'Fruits', price: '7.95', ...i })),
})
// Deleting runs outside a transaction, straight on prisma.order
const db = {
  deleteMany: async ({ where }) => {
    const o = orders[where.id]
    if (!o || o.status !== where.status) return { count: 0 }
    delete orders[where.id]
    return { count: 1 }
  },
  findUnique: async ({ where }) => (orders[where.id] ? { status: orders[where.id].status } : null),
}
vi.mock('../src/server/db.js', () => ({ prisma: { $transaction: (fn) => fn(tx), order: db } }))

const { deleteCancelledOrder, setOrderStatus } = await import('../src/server/adminOrders.js')
const { categoryName } = await import('../src/server/categories.js')

beforeEach(() => {
  orders = { 1: { id: 1, status: 'PENDING', items: [{ productId: 7, qty: 2 }, { productId: null, qty: 1 }] } }
  stock = { 7: 5 }
  tx.product.updateMany.mockClear()
  sales.length = 0
})

describe('setOrderStatus', () => {
  it('moves an open order along', async () => {
    const res = await setOrderStatus(1, 'PACKED')
    expect(res.order.status).toBe('PACKED')
    expect(res.order.total).toBe(15.9)
    expect(stock[7]).toBe(5)
  })
  it('puts the items that still exist back in stock when cancelling, once', async () => {
    expect((await setOrderStatus(1, 'CANCELLED')).restocked).toBe(true)
    expect(stock[7]).toBe(7)
    expect(tx.product.updateMany).toHaveBeenCalledTimes(1) // the deleted product is skipped
    expect((await setOrderStatus(1, 'PENDING')).error).toMatch(/can't be changed/)
    expect((await setOrderStatus(1, 'CANCELLED')).error).toBeTruthy()
    expect(stock[7]).toBe(7)
  })
  it('keeps delivered orders closed and rejects unknown statuses / orders', async () => {
    await setOrderStatus(1, 'DELIVERED')
    expect((await setOrderStatus(1, 'CANCELLED')).error).toMatch(/can't be changed/)
    expect(sales).toHaveLength(1) // closed: no second sale either
    expect((await setOrderStatus(1, 'SHIPPED')).error).toBe('Unknown status')
    expect((await setOrderStatus(99, 'PACKED')).error).toMatch(/no longer exists/)
  })
})

describe('deleteCancelledOrder', () => {
  it('deletes a cancelled order', async () => {
    await setOrderStatus(1, 'CANCELLED')
    expect(await deleteCancelledOrder(1)).toEqual({ deleted: 1 })
    expect(orders[1]).toBeUndefined()
  })
  it('refuses open and delivered orders, and ones that are gone', async () => {
    expect((await deleteCancelledOrder(1)).error).toBe('Only cancelled orders can be deleted')
    await setOrderStatus(1, 'DELIVERED')
    expect((await deleteCancelledOrder(1)).error).toBe('Only cancelled orders can be deleted')
    expect(orders[1]).toBeDefined()
    expect((await deleteCancelledOrder(99)).error).toMatch(/no longer exists/)
  })
})

describe('delivered orders become sales', () => {
  it('records one online cash sale with the order, its customer and its lines', async () => {
    await setOrderStatus(1, 'DELIVERED')
    expect(sales).toHaveLength(1)
    expect(sales[0]).toMatchObject({ channel: 'ONLINE', payment: 'CASH', orderId: 1, userId: 3, total: '15.90' })
    expect(sales[0].items.create).toHaveLength(2)
  })
  it('records no sale for other statuses', async () => {
    await setOrderStatus(1, 'PACKED')
    await setOrderStatus(1, 'CANCELLED')
    expect(sales).toHaveLength(0)
  })
})

describe('categoryName', () => {
  it('tidies spaces and accepts shop-style names', () => {
    expect(categoryName.parse('  Frozen   Foods ')).toBe('Frozen Foods')
    expect(categoryName.parse("Baby & Kids' Care")).toBe("Baby & Kids' Care")
  })
  it('rejects too short, too long and odd characters', () => {
    expect(categoryName.safeParse('x').success).toBe(false)
    expect(categoryName.safeParse('y'.repeat(41)).success).toBe(false)
    expect(categoryName.safeParse('<script>').success).toBe(false)
  })
})
