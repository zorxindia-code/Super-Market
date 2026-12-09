import { beforeEach, describe, expect, it, vi } from 'vitest'
import Stripe from 'stripe'

// The real signature check, with a test secret; the order update itself is stubbed
const SECRET = 'whsec_test_secret'
const real = new Stripe('sk_test_dummy')
const settleSession = vi.fn(async () => ({ paid: 5 }))
const productsChanged = vi.fn()
vi.mock('../src/server/payments.js', () => ({ stripe: () => real }))
vi.mock('../src/server/paymentSettle.js', () => ({ settleSession: (...a) => settleSession(...a) }))
vi.mock('../src/server/events.js', () => ({ productsChanged: () => productsChanged() }))
const { POST } = await import('../src/app/api/stripe/webhook/route.js')

const event = (type) => JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: { id: 'cs_1', metadata: { orderId: '5' } } } })
const call = (body, signature) => POST(new Request('http://localhost/api/stripe/webhook', { method: 'POST', body, headers: { 'stripe-signature': signature } }))
const signed = (body) => real.webhooks.generateTestHeaderString({ payload: body, secret: SECRET })

beforeEach(() => {
  process.env.STRIPE_WEBHOOK_SECRET = SECRET
  settleSession.mockClear()
  productsChanged.mockClear()
})

describe('Stripe webhook', () => {
  it('records a payment Stripe signed', async () => {
    const body = event('checkout.session.completed')
    const res = await call(body, signed(body))
    expect(res.status).toBe(200)
    expect(settleSession).toHaveBeenCalledWith(expect.objectContaining({ id: 'cs_1' }))
    expect(productsChanged).toHaveBeenCalled()
  })
  it('refuses a message without a valid signature, and touches nothing', async () => {
    const body = event('checkout.session.completed')
    expect((await call(body, 't=1,v1=forged')).status).toBe(400)
    expect((await call(body, signed(event('checkout.session.expired')))).status).toBe(400) // signed for other content
    expect(settleSession).not.toHaveBeenCalled()
  })
  it('ignores events it does not need, and is off until the secret is set', async () => {
    const body = event('customer.created')
    expect((await call(body, signed(body))).status).toBe(200)
    expect(settleSession).not.toHaveBeenCalled()
    delete process.env.STRIPE_WEBHOOK_SECRET
    expect((await call(body, signed(body))).status).toBe(503)
  })
})
