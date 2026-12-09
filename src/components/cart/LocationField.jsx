import { lazy, Suspense, useState } from 'react'
import { createPortal } from 'react-dom'
import { MapPin, X } from 'lucide-react'

const LocationPicker = lazy(() => import('./LocationPicker.jsx')) // the map only loads when asked for

/**
 * "Pin location on map" at checkout: required, it tells the driver the exact door and fills in the address.
 * value: { lat, lng } | null; onChange(value).
 */
export default function LocationField({ value, onChange }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      {value ? (
        <div className="flex items-center gap-2 rounded-lg bg-lime-light/40 px-3.5 py-2.5 text-sm">
          <MapPin size={16} className="shrink-0 text-forest" />
          <span className="flex-1 font-medium text-forest">Location pinned</span>
          <button type="button" onClick={() => setOpen(true)} className="font-medium text-forest underline-offset-2 hover:underline">Change</button>
          <button type="button" onClick={() => onChange(null)} aria-label="Remove pinned location" className="grid size-7 place-items-center rounded-full text-ink/50 hover:bg-white hover:text-red-600"><X size={15} /></button>
        </div>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-forest/40 px-3.5 py-2.5 text-sm font-medium text-forest transition hover:bg-lime-light/30">
          <MapPin size={16} /> Pin location on map
        </button>
      )}
      {/* On document.body: the checkout form around this field must not hold the picker's own controls */}
      {open && createPortal(
        <Suspense fallback={null}>
          <LocationPicker value={value} onClose={() => setOpen(false)} onPick={(spot) => (onChange(spot), setOpen(false))} />
        </Suspense>,
        document.body,
      )}
    </div>
  )
}
