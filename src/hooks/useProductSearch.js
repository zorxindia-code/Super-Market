import { useCallback, useEffect, useRef, useState } from 'react'
import { useDebounce } from './useDebounce.js'
import { onProductsChanged } from '../lib/liveEvents.js'

const TIMEOUT_MS = 8000 // give up on a slow request instead of spinning forever

/**
 * Backend product search with:
 * - debouncing: the server is asked only after typing pauses for 300 ms
 * - aborting: a newer search cancels the one still in flight (no out-of-order results)
 * - a timeout: requests slower than 8 s are aborted with a clear message
 * - live updates: when the database changes (server event) the current results are refetched
 * `initial` is the first page rendered on the server, so the page shows products immediately.
 */
export function useProductSearch({ query, category, sort = 'old', pageSize = 12, initial }) {
  const q = useDebounce(query.trim(), 300)
  const [state, setState] = useState(() => ({
    items: initial?.items ?? [], total: initial?.total ?? 0, version: initial?.version ?? 0, loading: !initial, mode: 'search', error: '',
  }))
  const ctrlRef = useRef(null)
  const live = useRef(state)
  live.current = state

  const run = useCallback(
    async ({ offset = 0, limit = pageSize, append = false, mode = 'search' } = {}) => {
      ctrlRef.current?.abort() // cancel the previous request
      const ctrl = new AbortController()
      ctrlRef.current = ctrl
      setState((s) => ({ ...s, loading: true, mode: append ? 'more' : mode, error: '' }))
      try {
        const params = new URLSearchParams({ q, category, sort, offset, limit })
        const res = await fetch(`/api/products?${params}`, {
          signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(TIMEOUT_MS)]),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        if (ctrl.signal.aborted) return
        setState((s) => ({
          items: append ? [...s.items, ...data.items] : data.items,
          total: data.total,
          version: Math.max(s.version, data.version),
          loading: false,
          mode: s.mode,
          error: '',
        }))
      } catch (e) {
        if (ctrl.signal.aborted) return // replaced by a newer search: not an error
        const msg = e.name === 'TimeoutError' ? 'The search is taking too long. Please try again.' : 'Could not load products.'
        setState((s) => ({ ...s, loading: false, error: msg }))
      }
    },
    [q, category, sort, pageSize],
  )

  // New search text / category / sort → fresh first page (skipped once for the server-rendered page)
  const first = useRef(Boolean(initial))
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    run()
  }, [run])

  // Database changed somewhere → refetch what is on screen (same number of rows)
  const runRef = useRef(run)
  runRef.current = run
  useEffect(
    () =>
      onProductsChanged((version) => {
        if (version <= live.current.version) return
        runRef.current({ mode: 'refresh', limit: Math.min(48, Math.max(pageSize, live.current.items.length)) })
      }),
    [pageSize],
  )

  useEffect(() => () => ctrlRef.current?.abort(), [])

  const loadMore = () => run({ offset: state.items.length, append: true })
  // Back to the first page: those rows are already here, so no request is needed
  const showLess = () => setState((s) => ({ ...s, items: s.items.slice(0, pageSize) }))
  const reload = () => run({ mode: 'refresh', limit: Math.min(48, Math.max(pageSize, state.items.length)) })

  const typing = q !== query.trim()
  // searching: anything in flight; newSearch: different results are coming (not just a quiet refresh)
  return { ...state, searching: typing || state.loading, newSearch: typing || (state.loading && state.mode === 'search'), loadMore, showLess, reload }
}
