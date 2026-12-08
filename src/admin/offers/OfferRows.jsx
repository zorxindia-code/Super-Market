import { AnimatePresence, motion } from 'motion/react'
import { Pencil, Trash2 } from 'lucide-react'
import { appliesTo, dateRange, offerStatus } from './offerStatus.js'

const iconBtn = 'grid size-9 place-items-center rounded-lg transition'

function Actions({ o, onEdit, onDelete }) {
  return (
    <div className="flex shrink-0 gap-1.5">
      <button onClick={() => onEdit(o)} aria-label={`Edit ${o.title}`} className={`${iconBtn} bg-lime-light text-forest hover:bg-forest hover:text-white`}><Pencil size={16} /></button>
      <button onClick={() => onDelete(o)} aria-label={`Delete ${o.title}`} className={`${iconBtn} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}><Trash2 size={16} /></button>
    </div>
  )
}

const Status = ({ o }) => {
  const s = offerStatus(o)
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span>
}

const Discount = ({ o, className = '' }) => (
  <span className={`grid shrink-0 place-items-center rounded-xl bg-citrus font-display font-bold text-forest-dark ${className}`}>{o.discount}%</span>
)

const anim = { layout: true, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, x: -20 } }

/** Offers as a table on desktop, and as cards on phones / tablets. */
export default function OfferRows({ offers, onEdit, onDelete }) {
  return (
    <>
      <div className="hidden overflow-clip rounded-2xl bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-lime-light text-xs uppercase tracking-wider text-ink/55">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Offer</th>
              <th className="px-4 py-3.5 font-semibold">Applies to</th>
              <th className="px-4 py-3.5 font-semibold">Dates</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lime-light">
            <AnimatePresence initial={false}>
              {offers.map((o) => (
                <motion.tr key={o.id} {...anim} className="hover:bg-paper/70">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Discount o={o} className="size-12 text-sm" />
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{o.title}</span>
                        {o.description && <span className="line-clamp-1 text-xs text-ink/50">{o.description}</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink/70">{appliesTo(o)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink/70">{dateRange(o)}</td>
                  <td className="px-4 py-3"><Status o={o} /></td>
                  <td className="px-5 py-3"><div className="flex justify-end"><Actions o={o} onEdit={onEdit} onDelete={onDelete} /></div></td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
        <AnimatePresence initial={false}>
          {offers.map((o) => (
            <motion.div key={o.id} {...anim} className="flex gap-3 rounded-2xl bg-white p-3 shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)]">
              <Discount o={o} className="size-16 text-lg" />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate font-semibold text-ink">{o.title}</p>
                <p className="truncate text-xs text-ink/50">{appliesTo(o)}</p>
                <p className="text-xs text-ink/50">{dateRange(o)}</p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1.5 pt-2">
                  <Status o={o} />
                  <Actions o={o} onEdit={onEdit} onDelete={onDelete} />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
