import { useEffect, useRef, useState } from 'react'
import { fetchOrderAlerts } from '../../server/actions/adminOrders.js'
import { callAction } from '../../lib/callAction.js'
import { onProductsChanged } from '../../lib/liveEvents.js'

export const ORDERS_CHANGED = 'admin:orders-changed'

/** Tell the badge an order's status changed in this tab (a status change alone sends no live event). */
export const announceOrdersChanged = () => window.dispatchEvent(new Event(ORDERS_CHANGED))

/**
 * How many orders are pending, kept live: a new order takes stock, so the product event refetches it.
 * onNew(order) runs when an order newer than any seen before comes in (not on the first load).
 */
export function useOrderAlerts(onNew) {
  const [pending, setPending] = useState(0)
  const seen = useRef(null) // id of the newest order already known
  const onNewRef = useRef(onNew)
  onNewRef.current = onNew

  useEffect(() => {
    let alive = true
    const check = async () => {
      const res = await callAction(fetchOrderAlerts)
      if (!alive || !res || res.error) return
      setPending(res.pending)
      const id = res.latest?.id ?? 0
      if (seen.current !== null && id > seen.current) onNewRef.current?.(res.latest)
      seen.current = Math.max(seen.current ?? 0, id)
    }
    check()
    const stop = onProductsChanged(check)
    window.addEventListener(ORDERS_CHANGED, check)
    window.addEventListener('focus', check)
    return () => {
      alive = false
      stop()
      window.removeEventListener(ORDERS_CHANGED, check)
      window.removeEventListener('focus', check)
    }
  }, [])

  return pending
}
