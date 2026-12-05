import { useState } from 'react'
import { callAction } from '../../lib/callAction.js'

/** A newest-first list from the server: the first page comes with the page, "Load more" asks for the next. */
export function usePagedList(initial, fetchPage) {
  const [items, setItems] = useState(initial.items)
  const [total, setTotal] = useState(initial.total)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadMore = async () => {
    setLoading(true)
    setError('')
    const res = await callAction(fetchPage, { offset: items.length, limit: 20 })
    setLoading(false)
    if (res.error) return setError(res.error)
    setItems((old) => [...old, ...res.items.filter((n) => !old.some((o) => o.id === n.id))])
    setTotal(res.total)
  }
  // A row just saved here goes on top straight away
  const prepend = (row) => {
    setItems((old) => [row, ...old])
    setTotal((t) => t + 1)
  }
  return { items, total, loading, error, loadMore, prepend, more: items.length < total }
}
