import { ChevronLeft, ChevronRight, Star, Truck } from 'lucide-react'
import { deliveryNote } from '../../../data/delivery.js'
import { useDelivery } from '../../../hooks/useDelivery.js'

const pad = (n) => String(n).padStart(2, '0')

/** Counter, step bars and arrows under the hero text, plus the delivery / rating note. */
export default function Steps({ index, count, goTo }) {
  const delivery = useDelivery()
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-10">
      {/* White pill on small screens, where this sits over the coloured wave */}
      <div className="flex items-center gap-3 rounded-full bg-white/90 px-4 sm:gap-4 lg:bg-transparent lg:px-0">
        <p className="font-display text-sm font-semibold tabular-nums text-forest-dark">
          <span className="text-2xl text-lime">{pad(index + 1)}</span>
          <span className="text-ink/40"> / {pad(count)}</span>
        </p>
        <div className="flex gap-2">
          {Array.from({ length: count }, (_, i) => (
            <button key={i} onClick={() => goTo(i)} aria-label={`Show product ${i + 1}`} className="group py-3">
              <span className="block h-1 w-7 overflow-hidden rounded-full bg-forest-dark/15 transition group-hover:bg-forest-dark/30 sm:w-10">
                <span className={`block h-full origin-left bg-lime transition-transform duration-500 ${i <= index ? 'scale-x-100' : 'scale-x-0'}`} />
              </span>
            </button>
          ))}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous product" className="grid size-10 place-items-center rounded-full border border-forest-dark/25 text-forest-dark transition enabled:hover:bg-forest-dark enabled:hover:text-white disabled:opacity-35">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => goTo(index + 1)} disabled={index === count - 1} aria-label="Next product" className="grid size-10 place-items-center rounded-full bg-forest-dark text-white transition enabled:hover:bg-forest disabled:opacity-35">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="hidden items-center gap-4 text-sm text-ink/70 xl:flex">
        <span className="flex items-center gap-2"><Truck size={18} className="text-lime" /> {deliveryNote(delivery)}</span>
        <span className="h-5 w-px bg-ink/15" />
        <span className="flex items-center gap-1">4.8 <Star size={14} className="fill-citrus text-citrus" /> 2,000+ reviews</span>
      </div>
    </div>
  )
}
