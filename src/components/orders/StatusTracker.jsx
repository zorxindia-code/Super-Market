import { motion } from 'motion/react'
import { BadgeCheck, ClipboardList, House, Package, Truck, XCircle } from 'lucide-react'

// The road an order travels; Cancelled leaves it (shown instead of the steps)
const STEPS = [
  { status: 'PENDING', label: 'Placed', icon: ClipboardList },
  { status: 'CONFIRMED', label: 'Confirmed', icon: BadgeCheck },
  { status: 'PACKED', label: 'Packed', icon: Package },
  { status: 'OUT_FOR_DELIVERY', label: 'On the way', icon: Truck },
  { status: 'DELIVERED', label: 'Delivered', icon: House },
]

/** Five steps with the ones done in green and the current one ringed; a red note for a cancelled order. */
export default function StatusTracker({ status }) {
  if (status === 'CANCELLED') {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
        <XCircle size={18} /> This order was cancelled. Nothing will be delivered or charged.
      </p>
    )
  }
  const at = Math.max(0, STEPS.findIndex((s) => s.status === status))
  return (
    <ol aria-label="Order progress" className="relative grid grid-cols-5">
      {/* Grey track with the green part growing up to the current step */}
      <span className="absolute left-[10%] right-[10%] top-5 h-1 rounded-full bg-sage" aria-hidden="true" />
      <motion.span
        className="absolute left-[10%] top-5 h-1 rounded-full bg-forest"
        initial={{ width: 0 }}
        animate={{ width: `${(at / (STEPS.length - 1)) * 80}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      />
      {STEPS.map(({ status: s, label, icon: Icon }, i) => {
        const done = i <= at
        const now = i === at
        return (
          <li key={s} aria-current={now ? 'step' : undefined} className="relative flex flex-col items-center text-center">
            <span className={`grid size-11 place-items-center rounded-full border-4 border-white transition ${done ? 'bg-forest text-white' : 'bg-sage/60 text-ink/40'} ${now ? 'ring-4 ring-lime/40' : ''}`}>
              <Icon size={18} />
            </span>
            <span className={`mt-2 text-xs font-medium sm:text-sm ${now ? 'text-forest-dark' : done ? 'text-forest' : 'text-ink/45'}`}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
