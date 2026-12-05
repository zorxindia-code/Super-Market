import 'server-only'
import { unstable_rethrow } from 'next/navigation'

export const SERVER_ERROR = 'Something went wrong on our side. Please try again in a moment.'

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
    console.error(`[action:${name}]`, e)
    return { error: SERVER_ERROR }
  }
}
