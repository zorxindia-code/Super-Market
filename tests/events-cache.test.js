import { beforeEach, describe, expect, it, vi } from 'vitest'
import { bus, currentVersion, productsChanged } from '../src/server/events.js'
import { cached, clearProductCache } from '../src/server/productCache.js'

beforeEach(() => clearProductCache())

describe('event bus', () => {
  it('raises the version and notifies listeners on every change', () => {
    const seen = []
    const fn = (e) => seen.push(e.version)
    bus.on('products', fn)
    const before = currentVersion()
    productsChanged()
    productsChanged()
    bus.off('products', fn)
    expect(seen).toHaveLength(2)
    expect(seen[0]).toBeGreaterThan(before)
    expect(seen[1]).toBeGreaterThan(seen[0])
  })
})

describe('product cache', () => {
  it('shares one load between callers asking at the same time', async () => {
    const load = vi.fn(async () => 'rows')
    const [a, b] = await Promise.all([cached('k', load), cached('k', load)])
    expect([a, b]).toEqual(['rows', 'rows'])
    expect(load).toHaveBeenCalledTimes(1)
  })
  it('is emptied by a products event (event-driven invalidation)', async () => {
    const load = vi.fn(async () => 'rows')
    await cached('k', load)
    productsChanged()
    await cached('k', load)
    expect(load).toHaveBeenCalledTimes(2)
  })
  it('never keeps a failed load', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('db down')).mockResolvedValueOnce('rows')
    await expect(cached('k', load)).rejects.toThrow('db down')
    await expect(cached('k', load)).resolves.toBe('rows')
  })
})
