import 'server-only'
import { cookies } from 'next/headers'
import { COOKIE_SECURE } from './config.js'

// Holds the state, nonce, PKCE verifier and return path for one Google login, for 10 minutes. sameSite lax, so the
// browser still sends it when Google redirects back (a top-level GET from another site).
const COOKIE = 'fb_google'

export async function saveGoogleLogin(data) {
  ;(await cookies()).set(COOKIE, JSON.stringify(data), { httpOnly: true, secure: COOKIE_SECURE, sameSite: 'lax', path: '/', maxAge: 600 })
}

/** The saved login, read once: the cookie is removed so the same code can't be used twice. */
export async function takeGoogleLogin() {
  const store = await cookies()
  const raw = store.get(COOKIE)?.value
  store.delete(COOKIE)
  try {
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
