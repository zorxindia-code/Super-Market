import { describe, expect, it, vi } from 'vitest'
import { SERVER_ERROR, safely } from '../src/server/safe.js'
import { NETWORK_ERROR, callAction } from '../src/lib/callAction.js'

describe('safely (server actions)', () => {
  it('returns the action result untouched', async () => {
    expect(await safely('t', async () => ({ ok: true }))).toEqual({ ok: true })
  })
  it('turns an unexpected failure into a friendly { error } instead of a 500', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await safely('t', async () => { throw new Error('db down') })).toEqual({ error: `${SERVER_ERROR} (t · Error)` })
    // A Prisma-style code is shown, the error's own text (SQL, hosts) never is
    const res = await safely('login', async () => { throw Object.assign(new Error("Can't reach db.internal:5432"), { code: 'P1001' }) })
    expect(res.error).toMatch(/\(login · P1001\)$/)
    expect(res.error).not.toMatch(/internal/)
  })
  it("lets Next's redirect signal through", async () => {
    const redirect = Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT;replace;/admin;307;' })
    await expect(safely('t', async () => { throw redirect })).rejects.toBe(redirect)
  })
})

describe('callAction (browser)', () => {
  it('passes arguments and results through', async () => {
    const action = vi.fn(async (a, b) => a + b)
    expect(await callAction(action, 2, 3)).toBe(5)
  })
  it('turns a failed request (offline, outdated tab) into { error }', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await callAction(async () => { throw new TypeError('Failed to fetch') })).toEqual({ error: NETWORK_ERROR })
  })
})
