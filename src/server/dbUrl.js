// Neon puts an idle database to sleep, and waking it can take longer than Prisma's default 5 s
// connect timeout: the first request after a quiet spell then failed with "Can't reach database
// server". These defaults give it time to wake. Values already in the URL are kept.
const DEFAULTS = { connect_timeout: '20', pool_timeout: '20' }

/** The database URL with the timeouts added (unchanged if empty or not a URL). */
export function withTimeouts(url) {
  if (!url) return url
  try {
    const u = new URL(url)
    for (const [k, v] of Object.entries(DEFAULTS)) if (!u.searchParams.has(k)) u.searchParams.set(k, v)
    return u.toString()
  } catch {
    return url
  }
}

/** Interactive transactions (checkout, sales, purchases) may also wait for the database to wake. */
export const TRANSACTION_OPTIONS = { maxWait: 15000, timeout: 20000 }
