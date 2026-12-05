import 'server-only'
import { headers } from 'next/headers'
import { prisma } from './db.js'

// Failed logins: 5 per 15 minutes per key. Stored in Postgres, so it holds across every
// server instance (on Vercel each request may run on a different one).
const WINDOW = 15 * 60 * 1000
const LIMIT = 5

export async function clientIp() {
  const h = await headers()
  // Vercel sets x-real-ip / x-forwarded-for itself; elsewhere put a proxy in front that does too
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
}

const since = () => new Date(Date.now() - WINDOW)

/** True when any of these keys (IP, email) has used up its tries in the current window. */
export async function isLimited(keys) {
  const hit = await prisma.loginAttempt.findFirst({
    where: { key: { in: keys }, count: { gte: LIMIT }, start: { gt: since() } },
    select: { key: true },
  })
  return Boolean(hit)
}

export async function recordFail(keys) {
  for (const key of keys) {
    const row = await prisma.loginAttempt.findUnique({ where: { key } })
    if (!row || row.start <= since()) {
      // first failure, or the old window ran out: start counting again
      await prisma.loginAttempt.upsert({ where: { key }, create: { key, count: 1 }, update: { count: 1, start: new Date() } })
    } else {
      await prisma.loginAttempt.update({ where: { key }, data: { count: { increment: 1 } } })
    }
  }
  // Tidy up rows from long-finished windows now and then
  if (Math.random() < 0.05) await prisma.loginAttempt.deleteMany({ where: { start: { lt: since() } } })
}

export const clearFails = (keys) => prisma.loginAttempt.deleteMany({ where: { key: { in: keys } } })
