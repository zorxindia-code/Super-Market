import { useEffect, useRef, useState } from 'react'
import { fetchOrderAlerts } from '../../server/actions/adminOrders.js'
import { callAction } from '../../lib/callAction.js'
import { onProductsChanged } from '../../lib/liveEvents.js'

export const ORDERS_CHANGED = 'admin:orders-changed'

/** Tell the badge an order's status changed in this tab (a status change alone sends no live event). */
export const announceOrdersChanged = () => window.dispatchEvent(new Event(ORDERS_CHANGED))

const NO_STOCK_ALERT = { low: 0, out: 0, items: [] }

/**
 * How many orders are pending and how many products are running out, kept live: orders and stock
 * edits change the product data, so the product event refetches it. Returns { pending, stock }.
 * onNew(order) runs when an order newer than any seen before comes in (not on the first load);
 * onLow(stock) when more products are running low or out than before.
 */
export function useOrderAlerts(onNew, onLow) {
  const [pending, setPending] = useState(0)
  const [stock, setStock] = useState(NO_STOCK_ALERT)
  const seen = useRef(null) // id of the newest order already known
  const lowSeen = useRef(null) // low + out count already known
  const onNewRef = useRef(onNew)
  onNewRef.current = onNew
  const onLowRef = useRef(onLow)
  onLowRef.current = onLow

  useEffect(() => {
    let alive = true
    const check = async () => {
      const res = await callAction(fetchOrderAlerts)
      if (!alive || !res || res.error) return
      setPending(res.pending)
      setStock(res.stock ?? NO_STOCK_ALERT)
      const running = (res.stock?.low ?? 0) + (res.stock?.out ?? 0)
      if (lowSeen.current !== null && running > lowSeen.current) onLowRef.current?.(res.stock)
      lowSeen.current = running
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

  return { pending, stock }
}
