import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { DUMMY_HASH, hashPassword, verifyPassword } from '../../prisma/password.mjs'

// One spelling per email: trimmed and lower-case, so the unique index catches "Sara@Mail.com" too
const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(120, 'That email is too long')

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80, 'Keep the name under 80 characters'),
  email,
  password: z.string().min(8, 'Use at least 8 characters').max(128, 'Keep the password under 128 characters'),
})
export const signInSchema = z.object({ email, password: z.string().min(1, 'Enter your password').max(200) })

const TAKEN = { error: 'An account with this email already exists. Log in instead.', fields: { email: 'This email is already registered' } }
const GOOGLE_ONLY = { error: 'This email signs in with Google. Use "Continue with Google" below.' }
const fieldErrors = (err) => Object.fromEntries(err.issues.map((i) => [i.path[0], i.message]))
const plain = ({ id, name, email }) => ({ id, name, email })

/** New account. Returns { account } or { error, fields }; an email can only be registered once. */
export async function registerAccount(input) {
  const parsed = registerSchema.safeParse(input ?? {})
  if (!parsed.success) return { error: 'Please check the highlighted fields', fields: fieldErrors(parsed.error) }
  const { name, email, password } = parsed.data
  if (await prisma.account.findUnique({ where: { email }, select: { id: true } })) return TAKEN
  try {
    const row = await prisma.account.create({ data: { name, email, passwordHash: await hashPassword(password) } })
    return { account: plain(row) }
  } catch (e) {
    if (e?.code === 'P2002') return TAKEN // someone registered the same email at the same moment
    throw e
  }
}

/** Checks an email + password. Returns { account } or { error } (never says which part was wrong). */
export async function checkAccount(input) {
  const parsed = signInSchema.safeParse(input ?? {})
  if (!parsed.success) return { error: 'Enter your email and password', fields: fieldErrors(parsed.error) }
  const { email, password } = parsed.data
  const row = await prisma.account.findUnique({ where: { email } })
  // Hash checked even for unknown emails, so the answer takes as long either way
  // (an account made with Google has no password: checked against the dummy too, so never matches)
  const ok = await verifyPassword(password, row?.passwordHash ?? DUMMY_HASH)
  if (row && ok && row.passwordHash) return { account: plain(row) }
  if (row && !row.passwordHash && row.googleId) return GOOGLE_ONLY
  return { error: 'Wrong email or password' }
}

// sessionVersion is for the login token only (accountSession.js); it is never sent to the browser
export const findAccount = (id) =>
  prisma.account.findUnique({ where: { id }, select: { id: true, name: true, email: true, sessionVersion: true } })

/**
 * The account for a Google login ({ sub, email, name } with an email Google has verified).
 * Same Google id → that account; same email → that account, now linked to Google; else a new one.
 * So one person never ends up with two accounts.
 *
 * Linking drops the account's password and logs it out everywhere: registering never proved the
 * email was theirs, so someone could have signed up with another person's email first and would
 * otherwise share the account once its real owner arrives through Google.
 */
export async function googleAccount({ sub, email: rawEmail, name }) {
  const mail = email.parse(rawEmail)
  const byGoogle = await prisma.account.findUnique({ where: { googleId: sub } })
  if (byGoogle) return { account: plain(byGoogle) }
  const byEmail = await prisma.account.findUnique({ where: { email: mail } })
  if (byEmail) {
    const data = { googleId: sub, passwordHash: null, sessionVersion: { increment: 1 } }
    return { account: plain(await prisma.account.update({ where: { id: byEmail.id }, data })) }
  }
  const display = (name.trim() || mail.split('@')[0]).slice(0, 80)
  try {
    return { account: plain(await prisma.account.create({ data: { name: display, email: mail, googleId: sub } })) }
  } catch (e) {
    if (e?.code !== 'P2002') throw e
    // Two logins at the same moment: the other one made it, so use that
    return { account: plain(await prisma.account.findFirstOrThrow({ where: { OR: [{ googleId: sub }, { email: mail }] } })) }
  }
}
