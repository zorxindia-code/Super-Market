import 'server-only'
import path from 'node:path'

// Read lazily so `next build` works without secrets; a missing/weak secret fails on first use
export function jwtKey() {
  const s = process.env.JWT_SECRET
  if (!s || s.length < 32) throw new Error('JWT_SECRET must be set (32+ characters)')
  return new TextEncoder().encode(s)
}

export const SESSION_COOKIE = 'fb_admin'
export const SESSION_SECONDS = 2 * 60 * 60
// Secure cookies need HTTPS; browsers still accept them on http://localhost
export const COOKIE_SECURE = process.env.COOKIE_SECURE !== 'false'
export const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || 'uploads')
export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024
