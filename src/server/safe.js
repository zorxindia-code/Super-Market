import 'server-only'
import { unstable_rethrow } from 'next/navigation'

export const SERVER_ERROR = 'Something went wrong on our side. Please try again in a moment.'

/**
 * A short reference for the message: which action failed and what kind of error it was
 * ("login · P1001", "saveProduct · BlobError"). Safe to show: never the error's own text, which
 * can contain SQL or connection details. The full error is in the server log under the same name.
 */
export function errorRef(name, e) {
  const kind = typeof e?.code === 'string' && /^[A-Z0-9_]{2,20}$/i.test(e.code) ? e.code : e?.name || 'Error'
  return `${name} · ${kind}`
}

/**
 * Runs a Server Action body. An unexpected failure (database down, disk full…) becomes a normal
 * { error } result for the form instead of a 500 that crashes the page. Next's own signals
 * (redirect, notFound) are passed through untouched.
 */
export async function safely(name, fn) {
  try {
    return await fn()
  } catch (e) {
    unstable_rethrow(e)
    const ref = errorRef(name, e)
    console.error(`[action:${name}] (${ref})`, e)
    return { error: `${SERVER_ERROR} (${ref})` }
  }
}
