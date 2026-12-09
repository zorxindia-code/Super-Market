import { beforeEach, describe, expect, it, vi } from 'vitest'

// One card order and its stock, and a fake Stripe
let order, stock
const refunds = vi.fn(async () => ({ id: 're_1' }))
const expire = vi.fn(async () => ({}))
const matches = (w) => Object.entries(w).every(([k, v]) => (k === 'id' ? order?.id === v : order?.[k] === v))
const db = {
  order: {
    findUnique: vi.fn(async () => (order ? { ...order } : null)),
    updateMany: vi.fn(async ({ where, data }) => (order && matches(where) ? (Object.assign(order, data), { count: 1 }) : { count: 0 })),
    update: vi.fn(async ({ data }) => Object.assign(order, data)),
  },
  orderItem: { findMany: async () => order.items },
  product: { updateMany: vi.fn(async ({ where, data }) => ((stock[where.id] += data.stock.increment), { count: 1 })) },
}
vi.mock('../src/server/db.js', () => ({ prisma: { ...db, $transaction: (fn) => fn(db) } }))
vi.mock('../src/server/payments.js', () => ({ stripe: () => ({ refunds: { create: refunds }, checkout: { sessions: { expire } } }) }))

const { afterCancel, dropUnpaid, refundOrder, settleSession } = await import('../src/server/paymentSettle.js')
const session = (over = {}) => ({ id: 'cs_1', metadata: { orderId: '5' }, payment_status: 'paid', status: 'complete', payment_intent: 'pi_1', ...over })

beforeEach(() => {
  stock = { 7: 3 }
  order = { id: 5, status: 'PENDING', paymentMethod: 'CARD', paidAt: null, refundedAt: null, stripeSessionId: 'cs_1', stripePaymentId: null, items: [{ productId: 7, qty: 2 }] }
  refunds.mockClear()
  expire.mockClear()
})

describe('settleSession', () => {
  it('records a paid order once, with its payment for refunds', async () => {
    expect(await settleSession(session())).toEqual({ paid: 5 })
    expect(order).toMatchObject({ paidAt: expect.any(Date), stripePaymentId: 'pi_1', status: 'PENDING' })
    expect(await settleSession(session())).toEqual({}) // Stripe sends webhooks more than once
  })
  it('ignores a session for another order or payment page', async () => {
    expect(await settleSession(session({ id: 'cs_other' }))).toEqual({})
    expect(await settleSession(session({ metadata: {} }))).toEqual({})
    expect(order.paidAt).toBeNull()
  })
  it('cancels and restocks when the payment page ran out of time', async () => {
    expect(await settleSession(session({ payment_status: 'unpaid', status: 'expired' }))).toEqual({ cancelled: 5 })
    expect(order.status).toBe('CANCELLED')
    expect(stock[7]).toBe(5)
  })
  it('refunds a payment that arrives after the order was cancelled', async () => {
    order.status = 'CANCELLED'
    expect(await settleSession(session())).toMatchObject({ refunded: 5, lateRefund: 5 })
    expect(refunds).toHaveBeenCalledWith({ payment_intent: 'pi_1' }, { idempotencyKey: 'refund-order-5' })
  })
})

describe('refunds and cancelling', () => {
  it('refunds a cancelled paid order only once', async () => {
    Object.assign(order, { status: 'CANCELLED', paidAt: new Date(), stripePaymentId: 'pi_1' })
    expect(await refundOrder(5)).toEqual({ refunded: 5 })
    expect(order.refundedAt).toBeInstanceOf(Date)
    expect(await refundOrder(5)).toEqual({})
    expect(refunds).toHaveBeenCalledTimes(1)
  })
  it('says so, and can try again, when Stripe refuses the refund', async () => {
    Object.assign(order, { status: 'CANCELLED', paidAt: new Date(), stripePaymentId: 'pi_1' })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    refunds.mockRejectedValueOnce(new Error('card_declined'))
    expect((await refundOrder(5)).refundError).toMatch(/Stripe dashboard/)
    expect(order.refundedAt).toBeNull()
  })
  it('never refunds cash or open orders', async () => {
    expect(await refundOrder(5)).toEqual({}) // still pending
    Object.assign(order, { status: 'CANCELLED', paymentMethod: 'CASH' })
    expect(await refundOrder(5)).toEqual({})
    expect(refunds).not.toHaveBeenCalled()
  })
  it('after a cancel: closes an unpaid payment page, refunds a paid one', async () => {
    order.status = 'CANCELLED'
    expect(await afterCancel(5)).toEqual({})
    expect(expire).toHaveBeenCalledWith('cs_1')
    Object.assign(order, { paidAt: new Date(), stripePaymentId: 'pi_1' })
    expect(await afterCancel(5)).toEqual({ refunded: 5 })
  })
  it('dropUnpaid leaves paid orders alone', async () => {
    order.paidAt = new Date()
    expect(await dropUnpaid(5)).toEqual({})
    expect(order.status).toBe('PENDING')
  })
})
