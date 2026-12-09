import { Navigation } from 'lucide-react'

/**
 * Google Maps turn-by-turn directions to the spot, starting straight away (on a phone it opens the
 * Maps app in navigation; on a computer, the route from where you are).
 */
export const directionsUrl = (lat, lng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving&dir_action=navigate`

/** The pinned delivery spot in an embedded Google Map (needs no API key). Tapping it starts navigation. */
export default function GoogleMap({ lat, lng }) {
  const go = directionsUrl(lat, lng)
  return (
    <div className="space-y-2">
      <a href={go} target="_blank" rel="noopener noreferrer" aria-label="Start navigation in Google Maps" className="group relative block overflow-hidden rounded-xl">
        <iframe
          title="Pinned delivery location on Google Maps"
          src={`https://maps.google.com/maps?q=${lat},${lng}&z=17&output=embed`}
          loading="lazy"
          tabIndex={-1}
          className="pointer-events-none h-56 w-full border-0 bg-sage/40"
        />
        <span className="absolute inset-x-0 bottom-0 bg-forest/85 py-1.5 text-center text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">Tap to start navigation</span>
      </a>
      <a href={go} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">
        <Navigation size={16} /> Start navigation
      </a>
    </div>
  )
}
