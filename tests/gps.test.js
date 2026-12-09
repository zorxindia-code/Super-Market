import { afterEach, describe, expect, it, vi } from 'vitest'
import { bestPosition } from '../src/components/map/gps.js'

let watcher
const fakeGeo = () => {
  const geo = { watchPosition: vi.fn((ok, fail) => ((watcher = { ok, fail }), 7)), clearWatch: vi.fn() }
  vi.stubGlobal('navigator', { geolocation: geo })
  return geo
}
const fix = (lat, accuracy) => watcher.ok({ coords: { latitude: lat, longitude: 55, accuracy } })
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('bestPosition', () => {
  it('keeps the sharpest fix and stops once it is good enough', async () => {
    const geo = fakeGeo()
    const seen = []
    const run = bestPosition((f) => seen.push(f.accuracy), { goodEnough: 15 })
    fix(25.1, 900)
    fix(25.2, 1200) // worse: ignored
    fix(25.3, 40)
    fix(25.4, 9.6)
    expect(await run.done).toEqual({ lat: 25.4, lng: 55, accuracy: 10 })
    expect(seen).toEqual([900, 40, 10])
    expect(geo.clearWatch).toHaveBeenCalledWith(7)
  })
  it('settles for the best it got when time runs out', async () => {
    vi.useFakeTimers()
    fakeGeo()
    const run = bestPosition(null, { maxMs: 5000 })
    fix(25.1, 300)
    vi.advanceTimersByTime(5000)
    expect(await run.done).toEqual({ lat: 25.1, lng: 55, accuracy: 300 })
  })
  it('gives an error when location is refused, and { stopped } when stopped', async () => {
    fakeGeo()
    const refused = bestPosition()
    watcher.fail({ code: 1 })
    expect((await refused.done).error).toMatch(/Allow location access/)
    const run = bestPosition()
    run.stop()
    expect(await run.done).toEqual({ stopped: true })
  })
  it('explains when the browser has no location at all', async () => {
    vi.stubGlobal('navigator', {})
    expect((await bestPosition().done).error).toMatch(/can’t share your location/)
  })
})
