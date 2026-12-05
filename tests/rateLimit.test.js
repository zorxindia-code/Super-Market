import { describe, expect, it, vi } from 'vitest'

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '1.2.3.4, 10.0.0.1' }) }))

// A tiny in-memory stand-in for the LoginAttempt table
const rows = new Map()
vi.mock('../src/server/db.js', () => ({
  prisma: {
    loginAttempt: {
      findUnique: async ({ where }) => rows.get(where.key) ?? null,
      findFirst: async ({ where }) =>
        [...rows.values()].find((r) => where.key.in.includes(r.key) && r.count >= where.count.gte && r.start > where.start.gt) ?? null,
      upsert: async ({ where, create, update }) => rows.set(where.key, rows.has(where.key) ? { ...rows.get(where.key), ...update } : { ...create, start: new Date() }),
      update: async ({ where, data }) => rows.set(where.key, { ...rows.get(where.key), count: rows.get(where.key).count + data.count.increment }),
      deleteMany: async ({ where }) => (where.key ? where.key.in.forEach((k) => rows.delete(k)) : null),
    },
  },
}))

const { clearFails, clientIp, isLimited, recordFail } = await import('../src/server/rateLimit.js')

describe('login rate limit (stored in the database)', () => {
  it('uses the first address of x-forwarded-for', async () => {
    expect(await clientIp()).toBe('1.2.3.4')
  })
  it('blocks after 5 failures, per IP and per email, and clears on success', async () => {
    const keys = ['ip:1.2.3.4', 'email:a@b.co']
    for (let i = 0; i < 4; i++) await recordFail(keys)
    expect(await isLimited(keys)).toBe(false)
    await recordFail(keys)
    expect(await isLimited(keys)).toBe(true)
    expect(await isLimited(['ip:9.9.9.9', 'email:a@b.co'])).toBe(true) // same email from another IP
    await clearFails(keys)
    expect(await isLimited(keys)).toBe(false)
  })
  it('starts counting again once the 15-minute window is over', async () => {
    const keys = ['email:old@b.co']
    for (let i = 0; i < 5; i++) await recordFail(keys)
    rows.get('email:old@b.co').start = new Date(Date.now() - 16 * 60 * 1000)
    expect(await isLimited(keys)).toBe(false)
    await recordFail(keys)
    expect(rows.get('email:old@b.co').count).toBe(1)
  })
})
