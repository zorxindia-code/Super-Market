import { bus, currentVersion, startDbListener } from '../../../server/events.js'

export const dynamic = 'force-dynamic'

const HEADERS = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  'X-Accel-Buffering': 'no', // nginx: don't buffer the stream
}

// Serverless hosts (Vercel) can't hold a connection open for minutes: it gets cut, and the browser
// logs ERR_HTTP2_PING_FAILED. There each request just says the current version and ends; the
// browser's EventSource comes back by itself every RECHECK ms and refetches if the version went up.
// EVENTS_MODE=poll tries this anywhere; EVENTS_MODE=stream forces the long-lived stream.
const SHORT = process.env.EVENTS_MODE ? process.env.EVENTS_MODE === 'poll' : Boolean(process.env.VERCEL)
const RECHECK = 20000

/**
 * Server-Sent Events. Sends the current data version on connect; in stream mode the connection
 * stays open and sends it again every time the products or categories change.
 */
export function GET(request) {
  startDbListener() // no-op if instrumentation already started it
  const hello = `event: hello\ndata: ${JSON.stringify({ version: currentVersion() })}\n\n`
  if (SHORT) return new Response(`retry: ${RECHECK}\n\n${hello}`, { headers: HEADERS })

  const enc = new TextEncoder()
  let cleanup = () => {}
  const stream = new ReadableStream({
    start(ctrl) {
      const write = (text) => {
        try {
          ctrl.enqueue(enc.encode(text))
        } catch {
          cleanup()
        }
      }
      // Bursts of changes (e.g. a bulk import) are sent as one event
      let timer = null
      const onChange = () => {
        clearTimeout(timer)
        timer = setTimeout(() => write(`event: products\ndata: ${JSON.stringify({ version: currentVersion() })}\n\n`), 150)
      }
      const ping = setInterval(() => write(': ping\n\n'), 25000) // keeps proxies from closing it

      write(`retry: 3000\n\n${hello}`)
      bus.on('products', onChange)
      cleanup = () => {
        clearTimeout(timer)
        clearInterval(ping)
        bus.off('products', onChange)
      }
      request.signal.addEventListener('abort', () => {
        cleanup()
        try { ctrl.close() } catch { /* already closed */ }
      })
    },
    cancel: () => cleanup(),
  })
  return new Response(stream, { headers: { ...HEADERS, Connection: 'keep-alive' } })
}
