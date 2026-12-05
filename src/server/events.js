import { EventEmitter } from 'node:events'
import pg from 'pg'

/**
 * The app's event bus. Shared through globalThis so instrumentation, route handlers and
 * Server Actions (which Next may bundle separately) all see the same one.
 * Event 'products' → { version } whenever the Product table changes.
 */
const g = globalThis
export const bus = g.__fbBus ?? (g.__fbBus = new EventEmitter().setMaxListeners(0))
const state = g.__fbEvents ?? (g.__fbEvents = { version: Date.now(), client: null, started: false })

export const currentVersion = () => state.version

/** Announce a change (from a DB notification, or straight from an action on this server). */
export function productsChanged(at = Date.now()) {
  state.version = Math.max(state.version + 1, Number(at) || Date.now())
  bus.emit('products', { version: state.version })
}

/** LISTEN to Postgres; reconnects with back-off if the connection drops. */
export function startDbListener() {
  // LISTEN needs a direct connection: a pooled (PgBouncer) URL like Neon's -pooler one can't deliver notifications
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
  if (state.started || !url) return
  state.started = true
  let delay = 1000

  const connect = async () => {
    const client = new pg.Client({ connectionString: url })
    const retry = () => {
      if (state.client !== client) return
      state.client = null
      client.removeAllListeners()
      client.end().catch(() => {})
      setTimeout(connect, delay)
      delay = Math.min(delay * 2, 30000)
    }
    client.on('error', retry)
    client.on('end', retry)
    client.on('notification', (msg) => {
      if (msg.channel !== 'products_changed') return
      let at
      try { at = JSON.parse(msg.payload).at } catch { /* no payload: use now */ }
      productsChanged(at)
    })
    try {
      state.client = client
      await client.connect()
      await client.query('LISTEN products_changed')
      delay = 1000
      productsChanged() // anything missed while disconnected: treat as changed
      console.log('[events] listening for product changes')
    } catch (e) {
      console.error('[events] database listener failed, retrying:', e.message)
      retry()
    }
  }
  connect()
}
