import { useState } from 'react'
import { LoaderCircle, MapPin, Search } from 'lucide-react'
import { callAction } from '../../lib/callAction.js'
import { findPlaces } from '../../server/actions/geocode.js'

/** "Search a building or area" over the picker's map. onPick({ lat, lng }) moves the pin there. */
export default function PlaceSearch({ onPick, onError }) {
  const [q, setQ] = useState('')
  const [places, setPlaces] = useState(null) // null: no search yet
  const [busy, setBusy] = useState(false)

  // No <form> here: the picker sits inside the checkout form, and Enter must search, not place the order
  const search = async () => {
    if (busy || q.trim().length < 3) return onError('Type at least 3 letters of a place or area.')
    setBusy(true)
    const res = await callAction(findPlaces, q)
    setBusy(false)
    if (res?.error) return onError(res.error), setPlaces(null)
    onError('')
    setPlaces(res.places)
  }
  const pick = (p) => (setPlaces(null), onPick(p))

  return (
    <div data-own-escape={places ? '' : undefined} className="absolute top-3 right-16 left-3 z-[1000] sm:right-auto sm:w-80">
      <div role="search" className="flex items-center rounded-full bg-white shadow-lg ring-1 ring-sage">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') return e.preventDefault(), e.stopPropagation(), search()
            if (e.key === 'Escape' && places) e.stopPropagation(), setPlaces(null)
          }}
          enterKeyHint="search"
          placeholder="Search building, street or area"
          aria-label="Search for a place"
          maxLength={120}
          className="min-w-0 flex-1 rounded-l-full bg-transparent py-2.5 pl-4 text-sm outline-none"
        />
        <button type="button" onClick={search} aria-label="Search" disabled={busy} className="grid size-10 place-items-center rounded-full text-forest hover:bg-paper">
          {busy ? <LoaderCircle size={17} className="animate-spin" /> : <Search size={17} />}
        </button>
      </div>
      {places && (
        <ul className="mt-2 max-h-60 overflow-y-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-sage" data-lenis-prevent>
          {places.length === 0 && <li className="px-4 py-2.5 text-sm text-ink/60">No places found. Try another name, or tap the map.</li>}
          {places.map((p) => (
            <li key={`${p.lat},${p.lng}`}>
              <button type="button" onClick={() => pick(p)} className="flex w-full items-start gap-2 px-4 py-2 text-left text-sm hover:bg-paper">
                <MapPin size={15} className="mt-0.5 shrink-0 text-forest" /> <span className="line-clamp-2">{p.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
