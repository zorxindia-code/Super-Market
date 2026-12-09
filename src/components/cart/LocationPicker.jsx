import { useEffect } from 'react'
import { Check, Hand, LoaderCircle, LocateFixed, X } from 'lucide-react'
import { usePickerMap } from '../map/usePickerMap.js'
import PlaceSearch from '../map/PlaceSearch.jsx'

const round = (n) => Math.round(n * 1e6) / 1e6 // ~10 cm: plenty for a doorstep

/** How sure the GPS fix is, in words: close enough, or "check the pin". */
function AccuracyNote({ metres, locating }) {
  if (!metres) return null
  const close = metres <= 30
  return (
    <p className={`px-5 py-2 text-xs ${close ? 'bg-lime-light/40 text-forest' : 'bg-amber-50 text-amber-800'}`}>
      {close ? `Accurate to about ${metres} m.` : `Approximate: within about ${metres} m.`}
      {locating && ' Sharpening…'}
      {!close && !locating && ' Drag the pin onto your building, or switch to Satellite to find it.'}
    </p>
  )
}

/**
 * Full-screen map to pin the delivery spot: search a place, use the phone's GPS (it keeps sharpening
 * for a few seconds and shows how sure it is), tap the map or drag the pin, on a street or satellite map.
 * value: { lat, lng } | null. onPick({ lat, lng }), onClose().
 */
export default function LocationPicker({ value, onPick, onClose }) {
  const { box, spot, accuracy, locating, error, setError, locate, choose } = usePickerMap(value)

  // Escape closes only the picker, not the cart under it (or first the search results, if open)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.target?.closest?.('[data-own-escape]')) return
      e.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pick-title" className="fixed inset-0 z-[95] grid place-items-center bg-ink/50 p-0 backdrop-blur-sm sm:p-4">
      <div className="flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl sm:h-[min(680px,92vh)] sm:max-w-2xl sm:rounded-2xl">
        <header className="flex items-center gap-3 border-b border-lime-light px-5 py-4">
          <div className="flex-1">
            <h2 id="pick-title" className="font-display text-lg text-forest">Pin your delivery location</h2>
            <p className="text-xs text-ink/60">Search, or zoom in and put the pin on your building’s entrance.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close map" className="grid size-9 place-items-center rounded-full hover:bg-paper"><X size={18} /></button>
        </header>
        <div className="relative flex-1">
          <div ref={box} data-lenis-prevent className="absolute inset-0 z-0" aria-label="Map" />
          <PlaceSearch onPick={choose} onError={setError} />
          <button type="button" onClick={locate} disabled={locating} className="absolute right-3 bottom-3 z-[1000] inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-forest shadow-lg ring-1 ring-sage disabled:opacity-70">
            {locating ? <LoaderCircle size={16} className="animate-spin" /> : <LocateFixed size={16} />} {locating ? 'Finding you…' : 'Use my location'}
          </button>
        </div>
        <AccuracyNote metres={accuracy} locating={locating} />
        {error && <p role="alert" className="bg-red-50 px-5 py-2.5 text-sm text-red-700">{error}</p>}
        <footer className="flex gap-3 border-t border-lime-light px-5 py-4">
          <button type="button" onClick={onClose} className="btn flex-1 justify-center border border-sage text-ink/75">Cancel</button>
          {spot ? (
            <button type="button" onClick={() => onPick({ lat: round(spot.lat), lng: round(spot.lng) })} className="btn flex-1 justify-center bg-forest text-white hover:bg-forest-dark">
              <Check size={16} /> Confirm location
            </button>
          ) : (
            <p className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-paper px-3 text-center text-sm text-ink/60"><Hand size={16} className="shrink-0" /> Search, tap the map or use your location</p>
          )}
        </footer>
      </div>
    </div>
  )
}
