import { beforeEach, describe, expect, it, vi } from 'vitest'

// In-memory Account table with the unique email index
let rows
const account = {
  findUnique: vi.fn(async ({ where }) => rows.find((r) => (where.id ? r.id === where.id : r.email === where.email)) ?? null),
  create: vi.fn(async ({ data }) => {
    if (rows.some((r) => r.email === data.email)) throw Object.assign(new Error('Unique constraint'), { code: 'P2002' })
    const row = { id: rows.length + 1, ...data }
    rows.push(row)
    return row
  }),
}
vi.mock('../src/server/db.js', () => ({ prisma: { account } }))

const { checkAccount, registerAccount } = await import('../src/server/accounts.js')
const sara = { name: 'Sara Ali', email: 'sara@mail.com', password: 'fresh-best-1' }

beforeEach(() => {
  rows = []
})

describe('registerAccount', () => {
  it('creates an account with a hashed password, email in lower case', async () => {
    const res = await registerAccount({ ...sara, email: '  Sara@Mail.COM ' })
    expect(res.account).toEqual({ id: 1, name: 'Sara Ali', email: 'sara@mail.com' })
    expect(rows[0].passwordHash).toMatch(/^scrypt\$/)
    expect(rows[0].passwordHash).not.toContain(sara.password)
  })
  it('refuses an email that is already registered, whatever its capitals', async () => {
    await registerAccount(sara)
    const res = await registerAccount({ ...sara, name: 'Someone Else', email: 'SARA@mail.com' })
    expect(res.error).toMatch(/already exists/)
    expect(res.fields.email).toBe('This email is already registered')
    expect(rows).toHaveLength(1)
  })
  it('still refuses when two sign-ups race (the unique index catches it)', async () => {
    account.findUnique.mockResolvedValueOnce(null) // the check ran before the other one saved
    rows.push({ id: 1, name: 'Sara', email: 'sara@mail.com', passwordHash: 'x' })
    expect((await registerAccount(sara)).fields.email).toBe('This email is already registered')
  })
  it('says what is wrong with each field', async () => {
    const res = await registerAccount({ name: 'S', email: 'not-an-email', password: 'short' })
    expect(Object.keys(res.fields).sort()).toEqual(['email', 'name', 'password'])
    expect(rows).toHaveLength(0)
  })
})

describe('checkAccount', () => {
  it('logs in with the right password, any capitals in the email', async () => {
    await registerAccount(sara)
    expect((await checkAccount({ email: 'SARA@mail.com', password: sara.password })).account.name).toBe('Sara Ali')
  })
  it('gives the same answer for a wrong password and an unknown email', async () => {
    await registerAccount(sara)
    const wrong = await checkAccount({ email: sara.email, password: 'nope-nope' })
    const unknown = await checkAccount({ email: 'who@mail.com', password: 'nope-nope' })
    expect(wrong).toEqual({ error: 'Wrong email or password' })
    expect(unknown).toEqual(wrong)
  })
})
