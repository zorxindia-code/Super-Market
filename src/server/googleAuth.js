import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'

// "Continue with Google": the OAuth 2.0 authorization-code flow with OpenID Connect. The browser goes to
// Google, comes back to /api/auth/google/callback with a one-time code, and the server swaps that code
// (with the client secret, never sent to the browser) for an ID token signed by Google. PKCE on top:
// only the server that started the login holds the verifier, so a stolen code is useless on its own.
const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

/** The OAuth client from .env; read on use so the site still builds without it. */
export function googleConfig() {
  const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret, GOOGLE_REDIRECT_URI: redirect } = process.env
  if (!id || !secret || !redirect) throw new Error('GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REDIRECT_URI must be set')
  return { id, secret, redirect }
}

export const randomToken = () => randomBytes(32).toString('base64url') // 43 characters, as PKCE asks
const challenge = (verifier) => createHash('sha256').update(verifier).digest('base64url')

/** Where to send the shopper: Google's sign-in page for this site, asking only for name and email. */
export function googleAuthUrl({ state, nonce, verifier }) {
  const { id, redirect } = googleConfig()
  const params = new URLSearchParams({
    client_id: id,
    redirect_uri: redirect,
    response_type: 'code',
    scope: 'openid email profile',
    state, // checked on return: the reply belongs to a login this browser started
    nonce, // checked inside the ID token: it was made for this login, not replayed
    code_challenge: challenge(verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return `${AUTH_URL}?${params}`
}

/** Swaps the code for Google's ID token and checks it. Returns { sub, email, name } of a verified email. */
export async function googleProfile(code, { nonce, verifier }) {
  const { id, secret, redirect } = googleConfig()
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: id, client_secret: secret, redirect_uri: redirect, grant_type: 'authorization_code', code_verifier: verifier }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.id_token) throw new Error(`token exchange failed: ${data.error || res.status}`)

  // Signed by Google, for this site's client id, not expired, and made for this login
  const { payload } = await jwtVerify(data.id_token, keys, { issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: id })
  if (payload.nonce !== nonce) throw new Error('nonce mismatch')
  if (!payload.email || payload.email_verified !== true) throw new Error('email not verified by Google')
  return { sub: String(payload.sub), email: String(payload.email), name: String(payload.name || '') }
}

/** Only a path on this site is a place to come back to ("//evil.com" is another site). */
export const safeBack = (p) => (typeof p === 'string' && p.startsWith('/') && !p.startsWith('//') && !p.startsWith('/\\') ? p : '/')
