import { afterEach, describe, expect, it, vi } from 'vitest'

let account = { id: 12 }
vi.mock('../src/server/accountSession.js', () => ({ getAccount: async () => account }))
const { formatAddress, reverseGeocode, searchPlaces } = await import('../src/server/geocode.js')
const { addressAt, findPlaces } = await import('../src/server/actions/geocode.js')

const reply = (body, ok = true) => vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok, status: ok ? 200 : 503, json: async () => body })
afterEach(() => {
  vi.restoreAllMocks()
  account = { id: 12 }
})

describe('formatAddress', () => {
  it('makes one short line for the driver, without repeats', () => {
    expect(formatAddress({ house_number: '12', road: 'Al Wasl Road', neighbourhood: 'Jumeirah 1', suburb: 'Jumeirah 1', city: 'Dubai', country: 'UAE' }))
      .toBe('12 Al Wasl Road, Jumeirah 1, Dubai')
    expect(formatAddress({ building: 'Marina Tower', road: 'Al Marsa St', state: 'Dubai' })).toBe('Marina Tower, Al Marsa St, Dubai')
    expect(formatAddress({})).toBe('')
    expect(formatAddress({ road: 'Sheikh Zayed Rd', city: 'Dubai' }, 'Emirates Towers')).toBe('Emirates Towers, Sheikh Zayed Rd, Dubai')
  })
})

describe('reverseGeocode', () => {
  it('asks OpenStreetMap for the spot, naming the app', async () => {
    const fetch = reply({ address: { road: 'Al Wasl Road', city: 'Dubai' } })
    expect(await reverseGeocode({ lat: 25.2, lng: 55.27 })).toEqual({ address: 'Al Wasl Road, Dubai' })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toContain('lat=25.2&lon=55.27')
    expect(init.headers['User-Agent']).toMatch(/FreshAndBest/)
  })
  it('puts the place’s own name first, but not a road’s', async () => {
    reply({ category: 'building', name: 'Marina Heights', address: { road: 'Al Marsa St', city: 'Dubai' } })
    expect(await reverseGeocode({ lat: 1, lng: 2 })).toEqual({ address: 'Marina Heights, Al Marsa St, Dubai' })
    vi.restoreAllMocks()
    reply({ category: 'highway', name: 'Al Marsa St', address: { road: 'Al Marsa St', city: 'Dubai' } })
    expect(await reverseGeocode({ lat: 1, lng: 2 })).toEqual({ address: 'Al Marsa St, Dubai' })
  })
  it('falls back to the full name, and asks to type it when the lookup fails', async () => {
    reply({ address: {}, display_name: 'Somewhere, Dubai' })
    expect(await reverseGeocode({ lat: 1, lng: 2 })).toEqual({ address: 'Somewhere, Dubai' })
    vi.restoreAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    reply({}, false)
    expect((await reverseGeocode({ lat: 1, lng: 2 })).error).toMatch(/type it/)
  })
})

describe('addressAt', () => {
  it('is for logged-in shoppers and real spots only', async () => {
    const fetch = reply({ address: { road: 'X' } })
    expect((await addressAt({ lat: 200, lng: 0 })).error).toMatch(/pin your location again/)
    account = null
    expect((await addressAt({ lat: 25, lng: 55 })).needLogin).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('place search', () => {
  it('looks in the UAE only, and gives spots with labels', async () => {
    const fetch = reply([{ lat: '25.07', lon: '55.14', display_name: 'Dubai Marina Mall, Dubai' }, { lat: 'x', lon: '1' }])
    expect(await searchPlaces('marina mall')).toEqual({ places: [{ lat: 25.07, lng: 55.14, label: 'Dubai Marina Mall, Dubai' }] })
    const [url, init] = fetch.mock.calls[0]
    expect(url).toContain('/search?q=marina+mall&')
    expect(url).toContain('countrycodes=ae')
    expect(init.headers['User-Agent']).toMatch(/FreshAndBest/)
  })
  it('says so when the lookup fails, and needs a login and 3 letters', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const fetch = reply({}, false)
    expect((await searchPlaces('abc')).error).toMatch(/Tap the map/)
    expect((await findPlaces(' a ')).error).toMatch(/3 letters/)
    account = null
    expect((await findPlaces('marina')).needLogin).toBe(true)
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
