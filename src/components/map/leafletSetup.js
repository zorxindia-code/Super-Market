import 'leaflet/dist/leaflet.css'

export const DUBAI = { lat: 25.2048, lng: 55.2708 } // where the map opens when we don't know yet
const PIN = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="#1f5135" stroke="#fff" stroke-width="1.5"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>`

// Street map, plus satellite photos to find the exact building and gate (Esri World Imagery: free
// with its attribution shown; for heavy commercial traffic Esri asks for an ArcGIS account).
const STREETS = ['https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxNativeZoom: 19, attribution: '&copy; OpenStreetMap contributors' }]
const SATELLITE = ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' }]

/**
 * Leaflet (loaded on demand, it needs the browser) and a map in el: street map, with a Satellite
 * switch when options.layers is true. alive() is asked once Leaflet has loaded: false (the component
 * went away meanwhile) gives null. Returns { L, map, pinAt }.
 */
export async function makeMap(el, center, zoom, { layers = false, ...options } = {}, alive = () => true) {
  const { default: L } = await import('leaflet')
  if (!alive() || !el) return null
  const map = L.map(el, { maxZoom: 20, zoomControl: !layers, ...options }).setView([center.lat, center.lng], zoom)
  const streets = L.tileLayer(...STREETS).addTo(map)
  if (layers) L.control.zoom({ position: 'bottomleft' }).addTo(map) // the top left is for the search box
  if (layers) L.control.layers({ Map: streets, Satellite: L.tileLayer(...SATELLITE) }, null, { position: 'topright' }).addTo(map)
  const pinAt = (spot, opts = {}) => L.marker([spot.lat, spot.lng], { icon: L.divIcon({ html: PIN, className: '', iconSize: [36, 36], iconAnchor: [18, 34] }), keyboard: false, ...opts }).addTo(map)
  return { L, map, pinAt }
}
