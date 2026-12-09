import { useEffect, useRef, useState } from 'react'
import { DUBAI, makeMap } from './leafletSetup.js'
import { bestPosition } from './gps.js'

/**
 * The map behind the location picker: where the pin is (spot), how sure GPS was (accuracy, metres;
 * null when the shopper placed it by hand), and the ways to move it: locate() for GPS, choose(spot)
 * for a search result, a tap on the map, or dragging the pin.
 */
export function usePickerMap(value) {
  const box = useRef(null)
  const map = useRef(null) // { L, map, pinAt, pin, ring }
  const gps = useRef(null)
  const [spot, setSpot] = useState(value ?? null) // nothing until they tap, drag, search or locate
  const [accuracy, setAccuracy] = useState(null)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const spotRef = useRef(spot)
  spotRef.current = spot

  const stopGps = () => {
    gps.current?.stop()
    gps.current = null
    setLocating(false)
  }
  const show = (s, zoom) => map.current?.map.setView([s.lat, s.lng], zoom)
  const choose = (s, { acc = null, zoom = 18 } = {}) => {
    setSpot({ lat: s.lat, lng: s.lng })
    setAccuracy(acc)
    setError('')
    if (zoom) show(s, zoom)
  }
  const byHand = (s) => (stopGps(), choose(s, { zoom: 0 })) // their own tap or drag wins over GPS

  const locate = async () => {
    stopGps()
    setLocating(true)
    setError('')
    // Each sharper fix moves the pin; a rough one (Wi-Fi) shows the area, a GPS one the street
    const run = bestPosition((fix) => choose(fix, { acc: fix.accuracy, zoom: fix.accuracy > 150 ? 16 : 18 }))
    gps.current = run
    const res = await run.done
    if (gps.current !== run) return // stopped, or a newer search took over
    gps.current = null
    setLocating(false)
    if (res.error) setError(res.error)
  }

  useEffect(() => {
    let gone = false
    makeMap(box.current, value ?? DUBAI, value ? 18 : 11, { layers: true }, () => !gone).then((m) => {
      if (!m) return
      m.map.on('click', (e) => byHand(e.latlng))
      map.current = m
      // A spot that came before the map did (their earlier pin, or a quick GPS fix): show it now
      setSpot((now) => (now ? { ...now } : now))
      if (!value && spotRef.current) show(spotRef.current, 18)
    })
    if (!value) locate() // first time: start from where they are
    return () => {
      gone = true
      gps.current?.stop()
      gps.current = null
      map.current?.map.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- set up once per opening
  }, [])

  // The pin follows the spot, and a ring shows how far off GPS might be
  useEffect(() => {
    const m = map.current
    if (!m || !spot) return
    if (m.pin) m.pin.setLatLng([spot.lat, spot.lng])
    else {
      m.pin = m.pinAt(spot, { draggable: true })
      m.pin.on('dragend', () => byHand(m.pin.getLatLng()))
    }
    m.ring?.remove()
    m.ring = accuracy ? m.L.circle([spot.lat, spot.lng], { radius: accuracy, color: '#1f5135', weight: 1, fillOpacity: 0.08, interactive: false }).addTo(m.map) : null
    // eslint-disable-next-line react-hooks/exhaustive-deps -- byHand only reads refs and setters
  }, [spot, accuracy])

  return { box, spot, accuracy, locating, error, setError, locate, choose: (s) => (stopGps(), choose(s)) }
}
