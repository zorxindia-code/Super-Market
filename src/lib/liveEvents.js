// One shared EventSource per tab for live database events (see /api/events).
let source = null
let latest = 0
const listeners = new Set()

// Only when the data actually moved on: 'hello' also arrives on every reconnect (every ~20 s on
// Vercel, where each check is a short request), and that alone must not make pages refetch
const notify = (version) => {
  if (!(version > latest)) return
  latest = version
  listeners.forEach((fn) => fn(latest))
}

function open() {
  if (source || typeof window === 'undefined') return
  source = new EventSource('/api/events')
  // 'hello' arrives on every (re)connect: if anything changed while we were offline, listeners refetch
  source.addEventListener('hello', (e) => notify(JSON.parse(e.data).version))
  source.addEventListener('products', (e) => notify(JSON.parse(e.data).version))
  // EventSource reconnects by itself after errors (retry: 3000 from the server)
}

/** Latest product-data version this tab has heard about. */
export const latestVersion = () => latest

/** Calls fn(version) whenever the product data changes. Returns an unsubscribe function. */
export function onProductsChanged(fn) {
  open()
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
    if (!listeners.size && source) {
      source.close()
      source = null
    }
  }
}
