import 'server-only'
import { z } from 'zod'

// OpenStreetMap's free address lookup. Its rules: name the app, at most about one request a second
// (one per pin a shopper confirms is far below that). For heavy traffic, move to a paid provider.
const NOMINATIM = 'https://nominatim.openstreetmap.org'
const AGENT = 'FreshAndBest-Supermarket/1.0 (delivery address lookup)'

export const spotSchema = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })

/** An OpenStreetMap address as one short line for the driver: "Villa 12, Al Wasl Road, Jumeirah 1, Dubai". */
export function formatAddress(a = {}, name = '') {
  const street = [a.house_number, a.road].filter(Boolean).join(' ')
  const parts = [name || a.building || a.amenity || a.shop || a.tourism || a.office, street, a.neighbourhood || a.quarter, a.suburb, a.city || a.town || a.village || a.state]
  const unique = parts.filter((p, i) => p && parts.indexOf(p) === i)
  return unique.join(', ').slice(0, 200)
}

/** The street address at a spot on the map: { address } or { error } (the shopper can always type it). */
export async function reverseGeocode({ lat, lng }) {
  const url = `${NOMINATIM}/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en&lat=${lat}&lon=${lng}`
  try {
    const res = await fetch(url, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(6000), cache: 'no-store' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    // The place's own name (a tower, a mall) helps the driver most; a road's name is already in the address
    const name = data.category === 'highway' ? '' : String(data.name ?? '')
    const address = formatAddress(data.address, name) || String(data.display_name ?? '').slice(0, 200)
    return address ? { address } : { error: 'No address found here. Please type it.' }
  } catch (e) {
    console.error('[geocode]', e?.message)
    return { error: 'Couldn’t look up the address. Please type it.' }
  }
}

export const placeQuery = z.string().trim().min(3).max(120)

/**
 * Places in the UAE matching what the shopper typed ("Marina Mall", "Al Barsha 1"): up to 5 of
 * { lat, lng, label }, or { error }. Only on a search they submit, never per keystroke (Nominatim's rules).
 */
export async function searchPlaces(q) {
  const params = new URLSearchParams({ q, format: 'jsonv2', countrycodes: 'ae', limit: '5', 'accept-language': 'en' })
  try {
    const res = await fetch(`${NOMINATIM}/search?${params}`, { headers: { 'User-Agent': AGENT }, signal: AbortSignal.timeout(6000), cache: 'no-store' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const places = (await res.json()).map((p) => ({ lat: Number(p.lat), lng: Number(p.lon), label: String(p.display_name ?? '').slice(0, 160) }))
    return { places: places.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)) }
  } catch (e) {
    console.error('[geocode] search', e?.message)
    return { error: 'Search isn’t working right now. Tap the map instead.' }
  }
}
