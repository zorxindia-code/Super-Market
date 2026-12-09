import { useEffect, useSyncExternalStore } from 'react'
import { deliveryRule } from '../server/actions/settings.js'
import { callAction } from '../lib/callAction.js'
import { DEFAULT_DELIVERY } from '../data/delivery.js'

// The delivery rule the admin set, shared by the cart, checkout and the hero (one copy per tab).
// Until the server answers, the defaults show; the server always charges its own copy anyway.
let rule = DEFAULT_DELIVERY
let asked = false
const listeners = new Set()

/** Asks the server again (e.g. when the cart opens, in case the admin changed it). */
export const refreshDelivery = () =>
  callAction(deliveryRule).then((res) => {
    if (!res?.delivery) return
    rule = res.delivery
    listeners.forEach((fn) => fn())
  })

const subscribe = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** { fee, freeFrom } in AED (freeFrom null = never free). */
export function useDelivery() {
  const value = useSyncExternalStore(subscribe, () => rule, () => DEFAULT_DELIVERY)
  useEffect(() => {
    if (asked) return
    asked = true
    refreshDelivery()
  }, [])
  return value
}
