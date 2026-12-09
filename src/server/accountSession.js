import 'server-only'
import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'
import { COOKIE_SECURE, jwtKey } from './config.js'
import { findAccount } from './accounts.js'

// Shoppers get their own cookie, apart from the admin's (fb_admin): a shopper token is never an admin one
const COOKIE = 'fb_account'
const SECONDS = 30 * 24 * 60 * 60 // stay logged in for 30 days

/**
 * Signs a JWT for the account and keeps it in an httpOnly cookie the page's JS can't read.
 * The token carries the account's sessionVersion: once that is raised, every older token stops working.
 */
export async function startAccountSession(account) {
  const row = await findAccount(account.id)
  if (!row) throw new Error('account not found')
  const token = await new SignJWT({ kind: 'account', ver: row.sessionVersion })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(account.id))
    .setIssuedAt()
    .setExpirationTime(`${SECONDS}s`)
    .sign(jwtKey())
  ;(await cookies()).set(COOKIE, token, { httpOnly: true, secure: COOKIE_SECURE, sameSite: 'lax', path: '/', maxAge: SECONDS })
}

export const endAccountSession = async () => (await cookies()).delete(COOKIE)

/** The logged-in shopper ({ id, name, email }) or null; a deleted account, or an ended session, is logged out at once. */
export async function getAccount() {
  const token = (await cookies()).get(COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, jwtKey(), { algorithms: ['HS256'] })
    if (payload.kind !== 'account') return null
    const row = await findAccount(Number(payload.sub))
    if (!row || (payload.ver ?? 0) !== row.sessionVersion) return null
    return { id: row.id, name: row.name, email: row.email }
  } catch {
    return null
  }
}
