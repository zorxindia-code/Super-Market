'use server'

import { getAccount } from '../accountSession.js'
import { placeQuery, reverseGeocode, searchPlaces, spotSchema } from '../geocode.js'
import { safely } from '../safe.js'

/** The address at the spot pinned at checkout: { address } or { error }. Logged-in shoppers only. */
export async function addressAt(rawSpot) {
  return safely('addressAt', async () => {
    if (!(await getAccount())) return { error: 'Please log in first.', needLogin: true }
    const spot = spotSchema.safeParse(rawSpot)
    if (!spot.success) return { error: 'Please pin your location again.' }
    return reverseGeocode(spot.data)
  })
}

/** Places matching a search in the location picker: { places } or { error }. Logged-in shoppers only. */
export async function findPlaces(rawQuery) {
  return safely('findPlaces', async () => {
    if (!(await getAccount())) return { error: 'Please log in first.', needLogin: true }
    const q = placeQuery.safeParse(rawQuery)
    if (!q.success) return { error: 'Type at least 3 letters of a place or area.' }
    return searchPlaces(q.data)
  })
}
