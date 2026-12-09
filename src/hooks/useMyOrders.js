import { useCallback, useEffect, useState } from 'react'
import { cancelMyOrder, deleteMyOrder, myOrders } from '../server/actions/myOrders.js'
import { payMyOrder } from '../server/actions/payments.js'
import { callAction } from '../lib/callAction.js'
import { useAccount } from './useAccount.js'

const EVERY = 30_000 // the admin moves orders along by hand: a check every half minute is plenty
const CHANGED = 'fb:orders-changed'

/** Tells an open My Orders list to load again now, e.g. right after placing an order. */
export const ordersChanged = () => window.dispatchEvent(new Event(CHANGED))

/**
 * The shopper's orders, kept fresh: again on logging in or out, when the tab comes back into view
 * and every 30 s while it is in view. orders is null when nobody is logged in.
 * Returns { orders, cancel(id), remove(id), pay(id), refresh }; the actions resolve to the server's reply ({ error } on failure).
 * pay(id) goes back to Stripe's page for an unfinished card payment (or notes it as paid).
 */
export function useMyOrders(initial) {
  const [orders, setOrders] = useState(initial)
  const account = useAccount()

  const refresh = useCallback(async () => {
    const res = await callAction(myOrders)
    if (res?.orders) setOrders(res.orders)
    else if (res?.needLogin) setOrders(null)
  }, [])

  useEffect(() => {
    refresh()
  }, [account?.id, refresh])

  useEffect(() => {
    const tick = () => document.visibilityState === 'visible' && refresh()
    const timer = setInterval(tick, EVERY)
    document.addEventListener('visibilitychange', tick)
    window.addEventListener(CHANGED, refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
      window.removeEventListener(CHANGED, refresh)
    }
  }, [refresh])

  const cancel = async (id) => {
    const res = await callAction(cancelMyOrder, id)
    if (res?.cancelled) setOrders((list) => list.map((o) => (o.id === id ? { ...o, status: 'CANCELLED' } : o)))
    else refresh() // e.g. the shop confirmed it meanwhile: show where it really is
    return res ?? {}
  }
  const remove = async (id) => {
    const res = await callAction(deleteMyOrder, id)
    if (res?.hidden) setOrders((list) => list.filter((o) => o.id !== id))
    return res ?? {}
  }

  const pay = async (id, { go = true } = {}) => {
    const res = await callAction(payMyOrder, id)
    if (res?.url && go) window.location.assign(res.url)
    else refresh()
    return res ?? {}
  }

  return { orders, cancel, remove, pay, refresh }
}
