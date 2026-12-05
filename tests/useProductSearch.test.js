// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Live events: capture the listener so tests can fire "database changed"
let emit = () => {}
vi.mock('../src/lib/liveEvents.js', () => ({ onProductsChanged: (fn) => ((emit = fn), () => {}) }))
const { useProductSearch } = await import('../src/hooks/useProductSearch.js')

const reply = (items, version = 1) => ({ ok: true, json: async () => ({ items, total: items.length, version }) })
const initial = { items: [{ id: 1, name: 'Apple' }], total: 1, version: 1 }
const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(0) })

beforeEach(() => {
  vi.useFakeTimers()
  globalThis.fetch = vi.fn(async () => reply([{ id: 2, name: 'Milk' }]))
})
afterEach(() => vi.useRealTimers())

const setup = (props) => renderHook((p) => useProductSearch(p), { initialProps: { query: '', category: 'All', initial, ...props } })

describe('useProductSearch', () => {
  it('shows the server-rendered page without fetching', async () => {
    const { result } = setup()
    await flush()
    expect(fetch).not.toHaveBeenCalled()
    expect(result.current.items).toEqual(initial.items)
  })

  it('debounces typing into a single backend request', async () => {
    const { result, rerender } = setup()
    for (const q of ['m', 'mi', 'mil', 'milk']) {
      rerender({ query: q, category: 'All', initial })
      await act(async () => { await vi.advanceTimersByTimeAsync(100) })
    }
    expect(fetch).not.toHaveBeenCalled()
    expect(result.current.newSearch).toBe(true) // shimmer while typing
    await act(async () => { await vi.advanceTimersByTimeAsync(300) })
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch.mock.calls[0][0]).toContain('q=milk')
    expect(result.current.items).toEqual([{ id: 2, name: 'Milk' }])
  })

  it('aborts the previous request when a newer search starts', async () => {
    const signals = []
    fetch.mockImplementation((_url, { signal }) => {
      signals.push(signal)
      return new Promise(() => {}) // never answers
    })
    const { rerender } = setup()
    rerender({ query: 'mil', category: 'All', initial })
    await act(async () => { await vi.advanceTimersByTimeAsync(300) })
    rerender({ query: 'milk', category: 'All', initial })
    await act(async () => { await vi.advanceTimersByTimeAsync(300) })
    expect(signals).toHaveLength(2)
    expect(signals[0].aborted).toBe(true)
    expect(signals[1].aborted).toBe(false)
  })

  it('shows a friendly message when the request times out', async () => {
    fetch.mockRejectedValue(new DOMException('slow', 'TimeoutError'))
    const { result, rerender } = setup()
    rerender({ query: 'eggs', category: 'All', initial })
    await act(async () => { await vi.advanceTimersByTimeAsync(300) })
    expect(result.current.error).toMatch(/taking too long/)
    expect(result.current.loading).toBe(false)
  })

  it('refetches when the database reports a newer version, not an old one', async () => {
    const { result } = setup()
    await act(async () => emit(1)) // same version: nothing to do
    expect(fetch).not.toHaveBeenCalled()
    fetch.mockResolvedValue(reply([{ id: 1, name: 'Apple LIVE' }], 5))
    await act(async () => emit(5))
    await flush()
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(result.current.items[0].name).toBe('Apple LIVE')
    expect(result.current.newSearch).toBe(false) // a quiet refresh, no shimmer
  })
})
