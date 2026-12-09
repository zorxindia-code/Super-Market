import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { changeOrderStatus, fetchOrders, removeOrder } from '../../server/actions/adminOrders.js'
import { callAction } from '../../lib/callAction.js'
import { useDebounce } from '../../hooks/useDebounce.js'
import { onProductsChanged } from '../../lib/liveEvents.js'
import { announceOrdersChanged } from './useOrderAlerts.js'

const PAGE = 20

/**
 * The admin's order list: status tab + search (debounced), "load more", and a status change that
 * updates the row in place. New orders change the stock, so the product event refreshes this list too.
 */
export function useAdminOrders(initial) {
  const router = useRouter()
  const [status, setStatus] = useState('ALL')
  const [query, setQuery] = useState('')
  const q = useDebounce(query.trim(), 300)
  const [data, setData] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const latest = useRef(0) // only the newest request may update the list
  const first = useRef(true)

  const load = useCallback(
    async ({ append = false, limit = PAGE } = {}) => {
      const ticket = ++latest.current
      setLoading(true)
      setError('')
      const res = await callAction(fetchOrders, { status, q, offset: append ? data.items.length : 0, limit })
      if (ticket !== latest.current) return
      setLoading(false)
      if (res?.unauthorized) return router.replace('/admin/login')
      if (res?.error) return setError(res.error)
      setData((d) => (append ? { ...res, items: [...d.items, ...res.items] } : res))
    },
    [status, q, data.items.length, router],
  )

  // New filter or search: start from the top (the server already sent the first page)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    load()
  }, [status, q]) // eslint-disable-line react-hooks/exhaustive-deps

  // Something changed in the shop (e.g. a new order took stock): refresh what is on screen
  const reloadRef = useRef(load)
  reloadRef.current = () => load({ limit: Math.max(PAGE, data.items.length) })
  useEffect(() => onProductsChanged(() => reloadRef.current()), [])

  /** Changes an order's status; returns { order } or { error }. */
  const setOrderStatus = async (id, next) => {
    const res = await callAction(changeOrderStatus, id, next)
    if (res?.unauthorized) router.replace('/admin/login')
    if (res?.order) {
      announceOrdersChanged()
      setData((d) => ({ ...d, items: d.items.map((o) => (o.id === id ? res.order : o)) }))
      load({ limit: Math.max(PAGE, data.items.length) }) // tab counts (and the filtered list) follow
    }
    return res ?? { error: 'Something went wrong' }
  }

  /** Deletes an order (withSale: its sale too, if delivered); returns { deleted } or { error }. */
  const deleteOrder = async (id, withSale = false) => {
    const res = await callAction(removeOrder, id, withSale)
    if (res?.unauthorized) router.replace('/admin/login')
    if (res?.deleted) {
      announceOrdersChanged() // the pending badge follows
      setData((d) => ({ ...d, items: d.items.filter((o) => o.id !== id) }))
      load({ limit: Math.max(PAGE, data.items.length) }) // tab counts follow
    }
    return res ?? { error: 'Something went wrong' }
  }

  return {
    status, setStatus, query, setQuery,
    ...data, loading, error, searching: loading && query.trim() !== '',
    loadMore: () => load({ append: true }),
    reload: () => load({ limit: Math.max(PAGE, data.items.length) }),
    setOrderStatus, deleteOrder,
  }
}
