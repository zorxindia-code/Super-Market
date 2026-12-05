import 'server-only'
import { headers } from 'next/headers'

// Failed logins per key, kept in this server's memory: 5 failures per 15 minutes
const WINDOW = 15 * 60 * 1000
const LIMIT = 5
const fails = new Map()

const live = (key) => {
  const e = fails.get(key)
  if (e && Date.now() - e.start > WINDOW) fails.delete(key)
  return fails.get(key)
}

export async function clientIp() {
  const h = await headers()
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local'
}

/** True when any of these keys (IP, email) has used up its tries. */
export const isLimited = (keys) => keys.some((k) => (live(k)?.count ?? 0) >= LIMIT)

export function recordFail(keys) {
  for (const k of keys) {
    const e = live(k) ?? { start: Date.now(), count: 0 }
    e.count++
    fails.set(k, e)
  }
  if (fails.size > 10000) fails.clear() // never let the table grow without bound
}

export const clearFails = (keys) => keys.forEach((k) => fails.delete(k))
