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
      const sale = sales.findIndex((x) => x.orderId === o.id)
      return select.id ? full(o) : { ...full(o), userId: 3, paymentMethod: o.paymentMethod ?? 'CASH', adminHiddenAt: o.adminHiddenAt ?? null, sale: sale < 0 ? null : { id: sale + 1 } }
    }),
    updateMany: vi.fn(async ({ where, data }) => {
      const o = orders[where.id]
      if (!o || o.status !== where.status || ('adminHiddenAt' in where && o.adminHiddenAt)) return { count: 0 }
      Object.assign(o, data)
      return { count: 1 }
    }),
  },
  sale: {
    create: vi.fn(async ({ data }) => (sales.push(data), { id: sales.length })),
    update: vi.fn(async ({ where, data }) => Object.assign(sales[where.id - 1], data)),
    delete: vi.fn(async ({ where }) => sales.splice(where.id - 1, 1)[0]),
  },
  product: {
    updateMany: vi.fn(async ({ where, data }) => {
      stock[where.id] += data.stock.increment
      return { count: 1 }
    }),
  },
}
const full = (o) => ({
  id: o.id, status: o.status, customer: 'Sara', phone: '0501234567', address: 'Dubai Marina', subtotal: '15.90', delivery: '0', total: '15.90', createdAt: new Date(), updatedAt: new Date(),
  items: o.items.map((i, k) => ({ id: k + 1, name: `P${i.productId}`, category: 'Fruits', price: '7.95', ...i })),
})
vi.mock('../src/server/db.js', () => ({ prisma: { $transaction: (fn) => fn(tx) } }))

const { setOrderStatus } = await import('../src/server/adminOrders.js')
const { deleteOrder } = await import('../src/server/adminOrderDelete.js')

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
  it('records one online sale with the order, its customer, its lines and how it was paid', async () => {
    await setOrderStatus(1, 'DELIVERED')
    expect(sales).toHaveLength(1)
    expect(sales[0]).toMatchObject({ channel: 'ONLINE', payment: 'CASH', orderId: 1, userId: 3, total: '15.90' })
    expect(sales[0].items.create).toHaveLength(2)
    orders[2] = { id: 2, status: 'PENDING', paymentMethod: 'CARD', items: [] }
    await setOrderStatus(2, 'DELIVERED')
    expect(sales[1].payment).toBe('CARD')
  })
  it('records no sale for other statuses', async () => {
    await setOrderStatus(1, 'PACKED')
    await setOrderStatus(1, 'CANCELLED')
    expect(sales).toHaveLength(0)
  })
})

describe('deleteOrder', () => {
  it('hides a cancelled order from the admin only (its items are already back in stock)', async () => {
    await setOrderStatus(1, 'CANCELLED')
    const before = { ...stock }
    expect(await deleteOrder(1)).toEqual({ deleted: 1, restocked: false })
    expect(orders[1]).toMatchObject({ status: 'CANCELLED', adminHiddenAt: expect.any(Date) }) // the shopper still has it
    expect(stock).toEqual(before)
  })
  it('cancels an open order and puts its items back on the shelf', async () => {
    const before = { ...stock }
    expect(await deleteOrder(1)).toEqual({ deleted: 1, restocked: true })
    expect(orders[1].status).toBe('CANCELLED')
    expect(stock[7]).toBe(before[7] + 2) // the deleted product is skipped
  })
  it('keeps the sale of a delivered order unless asked to remove it too', async () => {
    await setOrderStatus(1, 'DELIVERED')
    expect(await deleteOrder(1)).toEqual({ deleted: 1, restocked: false })
    expect(sales).toHaveLength(1)
    expect(orders[1].status).toBe('DELIVERED')
  })
  it('removes the sale when withSale', async () => {
    await setOrderStatus(1, 'DELIVERED')
    await deleteOrder(1, { withSale: true })
    expect(sales).toHaveLength(0)
  })
  it('treats an order that is already gone as deleted, without restocking twice', async () => {
    expect(await deleteOrder(99)).toEqual({ deleted: 99, restocked: false })
    await deleteOrder(1)
    expect(await deleteOrder(1)).toEqual({ deleted: 1, restocked: false })
    expect(stock[7]).toBe(7) // put back once
  })
})
