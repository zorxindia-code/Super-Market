import { beforeEach, describe, expect, it, vi } from 'vitest'

// In-memory Account table with the unique email and googleId indexes
let rows
const match = (r, where) => Object.entries(where).every(([k, v]) => r[k] === v)
const account = {
  findUnique: vi.fn(async ({ where }) => rows.find((r) => match(r, where)) ?? null),
  findFirstOrThrow: vi.fn(async ({ where }) => rows.find((r) => where.OR.some((w) => match(r, w)))),
  update: vi.fn(async ({ where, data }) => {
    const row = rows.find((r) => r.id === where.id)
    const { sessionVersion, ...rest } = data
    return Object.assign(row, rest, sessionVersion?.increment ? { sessionVersion: row.sessionVersion + sessionVersion.increment } : {})
  }),
  create: vi.fn(async ({ data }) => {
    if (rows.some((r) => r.email === data.email || (data.googleId && r.googleId === data.googleId)))
      throw Object.assign(new Error('Unique constraint'), { code: 'P2002' })
    const row = { id: rows.length + 1, passwordHash: null, googleId: null, sessionVersion: 0, ...data }
    rows.push(row)
    return row
  }),
}
vi.mock('../src/server/db.js', () => ({ prisma: { account } }))

const { checkAccount, googleAccount, registerAccount } = await import('../src/server/accounts.js')
const sara = { sub: 'g-111', email: 'Sara@Mail.com', name: 'Sara Ali' }

beforeEach(() => {
  rows = []
})

describe('googleAccount', () => {
  it('makes a new account without a password, email in lower case', async () => {
    const { account: a } = await googleAccount(sara)
    expect(a).toEqual({ id: 1, name: 'Sara Ali', email: 'sara@mail.com' })
    expect(rows[0]).toMatchObject({ googleId: 'g-111', passwordHash: null })
  })
  it('logs into the same account the next time', async () => {
    await googleAccount(sara)
    expect((await googleAccount(sara)).account.id).toBe(1)
    expect(rows).toHaveLength(1)
  })
  it('links Google to an account already registered with that email, never a second account', async () => {
    await registerAccount({ name: 'Sara', email: 'sara@mail.com', password: 'fresh-best-1' })
    expect((await googleAccount(sara)).account.id).toBe(1)
    expect(rows).toHaveLength(1)
    expect(rows[0].googleId).toBe('g-111')
  })
  it('on linking, drops the unchecked password and ends every old session', async () => {
    // Someone signed up first with Sara's email and a password of their own
    await registerAccount({ name: 'Not Sara', email: 'sara@mail.com', password: 'squatter-pw-1' })
    await googleAccount(sara)
    expect(rows[0]).toMatchObject({ passwordHash: null, sessionVersion: 1 })
    const res = await checkAccount({ email: 'sara@mail.com', password: 'squatter-pw-1' })
    expect(res.account).toBeUndefined()
  })
  it('a returning Google login keeps its sessions', async () => {
    await googleAccount(sara)
    await googleAccount(sara)
    expect(rows[0].sessionVersion).toBe(0)
  })
  it('uses the start of the email when Google gives no name', async () => {
    expect((await googleAccount({ ...sara, name: '  ' })).account.name).toBe('sara')
  })
  it('uses the other login when two happen at the same moment', async () => {
    account.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(null)
    rows.push({ id: 1, name: 'Sara', email: 'sara@mail.com', googleId: 'g-111', passwordHash: null })
    expect((await googleAccount(sara)).account.id).toBe(1)
  })
})

describe('password login on a Google-only account', () => {
  it('never matches, and points to the Google button', async () => {
    await googleAccount(sara)
    const res = await checkAccount({ email: 'sara@mail.com', password: 'anything-at-all' })
    expect(res.account).toBeUndefined()
    expect(res.error).toMatch(/Continue with Google/)
  })
  it('register still refuses that email', async () => {
    await googleAccount(sara)
    expect((await registerAccount({ name: 'X Y', email: 'sara@mail.com', password: 'fresh-best-1' })).fields.email).toBeTruthy()
  })
})
