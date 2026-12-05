import { bus, currentVersion, startDbListener } from '../../../server/events.js'

export const dynamic = 'force-dynamic'
// Vercel stops a function after maxDuration and drops its connection (the browser then logs
// ERR_HTTP2_PING_FAILED). So there the stream ends cleanly a minute earlier, and the browser
// reconnects by itself 3 s later ('hello' then catches it up on anything it missed).
export const maxDuration = 300
const LIFETIME = process.env.VERCEL ? 240_000 : 0

/**
 * Server-Sent Events: one long-lived connection per browser tab. Sends the current data version
 * on connect and again every time the Product table changes, so pages update without polling.
 */
export function GET(request) {
  startDbListener() // no-op if instrumentation already started it
  const enc = new TextEncoder()
  let cleanup = () => {}

  const stream = new ReadableStream({
    start(ctrl) {
      const send = (event, data) => {
        try {
          ctrl.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
        } catch {
          cleanup()
        }
      }
      // Bursts of changes (e.g. a bulk import) are sent as one event
      let timer = null
      const onChange = () => {
        clearTimeout(timer)
        timer = setTimeout(() => send('products', { version: currentVersion() }), 150)
      }
      const ping = setInterval(() => {
        try { ctrl.enqueue(enc.encode(': ping\n\n')) } catch { cleanup() }
      }, 25000) // keeps proxies from closing it
      const end = LIFETIME && setTimeout(() => {
        cleanup()
        try { ctrl.close() } catch { /* already closed */ }
      }, LIFETIME)

      ctrl.enqueue(enc.encode('retry: 3000\n\n'))
      send('hello', { version: currentVersion() })
      bus.on('products', onChange)
      cleanup = () => {
        clearTimeout(timer)
        clearInterval(ping)
        clearTimeout(end)
        bus.off('products', onChange)
      }
      request.signal.addEventListener('abort', () => {
        cleanup()
        try { ctrl.close() } catch { /* already closed */ }
      })
    },
    cancel: () => cleanup(),
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no', // nginx: don't buffer the stream
    },
  })
}
