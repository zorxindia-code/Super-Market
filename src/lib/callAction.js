export const NETWORK_ERROR = 'Could not reach the server. Please refresh the page and try again.'

/**
 * Calls a Server Action from the browser. If the call itself fails (offline, server restarting,
 * or this tab still runs an older version of the site), you get { error } instead of a crash.
 * Next's own navigation signals (redirect) are passed through.
 */
export async function callAction(action, ...args) {
  try {
    return await action(...args)
  } catch (e) {
    if (String(e?.digest ?? '').startsWith('NEXT_')) throw e
    console.error('[action]', e)
    return { error: NETWORK_ERROR }
  }
}
