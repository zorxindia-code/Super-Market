import { beforeEach, describe, expect, it, vi } from 'vitest'

// The action's guards: who is logged in, the rate limit and the order itself are stubbed
let account
const createOrder = vi.fn(async () => ({ order: { id: 1, total: 20 } }))
vi.mock('../src/server/accountSession.js', () => ({ getAccount: async () => account }))
vi.mock('../src/server/orders.js', () => ({ createOrder: (...a) => createOrder(...a) }))
vi.mock('../src/server/events.js', () => ({ productsChanged: vi.fn() }))
let cardOn = true
const startCheckout = vi.fn(async () => ({ url: 'https://checkout.stripe.com/c/pay/cs_1' }))
const dropUnpaid = vi.fn(async () => ({ cancelled: 1 }))
vi.mock('../src/server/payments.js', () => ({ cardEnabled: () => cardOn, startCheckout: (...a) => startCheckout(...a) }))
vi.mock('../src/server/paymentSettle.js', () => ({ dropUnpaid: (...a) => dropUnpaid(...a) }))
vi.mock('../src/server/rateLimit.js', () => ({ clientIp: async () => '1.2.3.4', isLimited: async () => false, recordFail: vi.fn() }))

const { placeOrder } = await import('../src/server/actions/orders.js')
const input = { customer: 'Sara', phone: '+971501234567', address: 'Villa 4', items: [{ id: 1, qty: 1 }] }

beforeEach(() => {
  account = null
  cardOn = true
  createOrder.mockClear()
  startCheckout.mockClear()
  dropUnpaid.mockClear()
})

describe('placeOrder', () => {
  it('refuses a shopper who is not logged in, without touching the stock', async () => {
    expect(await placeOrder(input)).toEqual({ error: 'Please log in to place your order.', needLogin: true })
    expect(createOrder).not.toHaveBeenCalled()
  })
  it('places the order for the logged-in shopper', async () => {
    account = { id: 12, name: 'Sara', email: 'sara@mail.com' }
    expect(await placeOrder(input)).toEqual({ order: { id: 1, total: 20 } })
    expect(createOrder).toHaveBeenCalledWith(input, { accountId: 12 })
  })
  it('sends a card order to Stripe to pay, with the shopper\'s email', async () => {
    account = { id: 12, name: 'Sara', email: 'sara@mail.com' }
    const res = await placeOrder({ ...input, payment: 'CARD' })
    expect(res).toEqual({ order: { id: 1, total: 20 }, payUrl: 'https://checkout.stripe.com/c/pay/cs_1' })
    expect(startCheckout).toHaveBeenCalledWith(1, 'sara@mail.com')
  })
  it('cancels the order (stock back) when Stripe cannot start, and refuses cards before Stripe is set up', async () => {
    account = { id: 12, name: 'Sara', email: 'sara@mail.com' }
    vi.spyOn(console, 'error').mockImplementation(() => {})
    startCheckout.mockRejectedValueOnce(new Error('Invalid API key'))
    expect((await placeOrder({ ...input, payment: 'CARD' })).error).toMatch(/Card payment couldn’t start/)
    expect(dropUnpaid).toHaveBeenCalledWith(1)
    cardOn = false
    createOrder.mockClear()
    expect((await placeOrder({ ...input, payment: 'CARD' })).error).toMatch(/cash on delivery/)
    expect(createOrder).not.toHaveBeenCalled()
  })
})
