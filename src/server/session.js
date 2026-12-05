import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'
import { prisma } from './db.js'
import { COOKIE_SECURE, SESSION_COOKIE, SESSION_SECONDS, jwtKey } from './config.js'

/** Signs a short-lived JWT (HS256) and stores it in an httpOnly cookie the page's JS can't read. */
export async function startSession(admin) {
  const token = await new SignJWT({ role: admin.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(admin.id))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(jwtKey())
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: 'strict', // never sent with requests from other sites
    path: '/',
    maxAge: SESSION_SECONDS,
  })
}

export async function endSession() {
  ;(await cookies()).delete(SESSION_COOKIE)
}

/**
 * The logged-in admin, or null. Checks the token's signature and expiry (HS256 only), then
 * confirms the admin still exists in the database, so a removed admin is locked out at once.
 * cache(): checked once per request even if several components ask.
 */
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, jwtKey(), { algorithms: ['HS256'] })
    const admin = await prisma.admin.findUnique({
      where: { id: Number(payload.sub) },
      select: { id: true, email: true, role: true },
    })
    return admin?.role === 'ADMIN' ? admin : null
  } catch {
    return null
  }
})
