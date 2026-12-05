import { bus } from './events.js'

/**
 * In-memory cache for product reads (search pages, stats). Each entry is a promise, so many
 * visitors asking the same thing at once share one database query. Cleared the moment a
 * 'products' event arrives, so it is never stale; the TTL (10 min, 1 min on Vercel) is only a safety net.
 */
// Shorter on Vercel, where an idle instance may miss events while it is paused
const TTL = (process.env.VERCEL ? 60 : 600) * 1000
const MAX = 500
const g = globalThis
const store = g.__fbProductCache ?? (g.__fbProductCache = new Map())
if (!g.__fbProductCacheHooked) {
  g.__fbProductCacheHooked = true
  bus.on('products', () => store.clear())
}

export function cached(key, load) {
  const hit = store.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value
  if (store.size >= MAX) store.delete(store.keys().next().value) // drop the oldest
  const value = load().catch((e) => {
    store.delete(key) // never keep a failure
    throw e
  })
  store.set(key, { at: Date.now(), value })
  return value
}

export const clearProductCache = () => store.clear()
