import { beforeEach, describe, expect, it, vi } from 'vitest'

// A cookie jar standing in for next/headers, and one account row
const jar = new Map()
vi.mock('next/headers', () => ({
  cookies: async () => ({ get: (k) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k, v) => jar.set(k, v), delete: (k) => jar.delete(k) }),
}))
let row
vi.mock('../src/server/accounts.js', () => ({ findAccount: async (id) => (row && row.id === id ? { ...row } : null) }))
vi.stubEnv('JWT_SECRET', 'x'.repeat(40))

const { getAccount, startAccountSession } = await import('../src/server/accountSession.js')

beforeEach(() => {
  jar.clear()
  row = { id: 7, name: 'Sara Ali', email: 'sara@mail.com', sessionVersion: 0 }
})

describe('account sessions', () => {
  it('a new session finds the shopper, without the version', async () => {
    await startAccountSession({ id: 7 })
    expect(await getAccount()).toEqual({ id: 7, name: 'Sara Ali', email: 'sara@mail.com' })
  })
  it('raising sessionVersion logs out every existing session', async () => {
    await startAccountSession({ id: 7 })
    row.sessionVersion = 1
    expect(await getAccount()).toBeNull()
    await startAccountSession({ id: 7 }) // a fresh login works again
    expect(await getAccount()).toMatchObject({ id: 7 })
  })
  it('a deleted account is logged out', async () => {
    await startAccountSession({ id: 7 })
    row = null
    expect(await getAccount()).toBeNull()
  })
  it('a tampered cookie is refused', async () => {
    await startAccountSession({ id: 7 })
    jar.set('fb_account', jar.get('fb_account').slice(0, -2) + 'xx')
    expect(await getAccount()).toBeNull()
  })
})
