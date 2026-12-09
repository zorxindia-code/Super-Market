import { useEffect, useSyncExternalStore } from 'react'
import { whoAmI } from '../server/actions/account.js'
import { callAction } from '../lib/callAction.js'

// The logged-in shopper, shared by the navbar and the login popup (one copy per tab).
// The login cookie is httpOnly, so the server is asked once who it is.
let account = null
let asked = false
const listeners = new Set()

/** Updates everyone showing the account: after registering, logging in or out. */
export function setAccount(next) {
  account = next ?? null
  listeners.forEach((fn) => fn())
}

/** Asks the server again who is logged in (e.g. when the login popup opens). */
export const refreshAccount = () => callAction(whoAmI).then((res) => res && !res.error && setAccount(res.account))

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** { id, name, email } of the logged-in shopper, or null. */
export function useAccount() {
  const value = useSyncExternalStore(subscribe, () => account, () => null)
  useEffect(() => {
    if (asked) return
    asked = true
    refreshAccount()
  }, [])
  return value
}
