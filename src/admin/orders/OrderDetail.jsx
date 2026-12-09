import { useState } from 'react'
import { motion } from 'motion/react'
import { LoaderCircle, MapPin, Phone, Trash2, User, X } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { ORDER_STATUSES, STATUS, isFinal } from '../../data/orderStatus.js'
import { useLockScroll } from '../../hooks/useLockScroll.js'
import { StatusBadge } from './StatusBadge.jsx'
import { when } from './OrderRows.jsx'
import GoogleMap from './GoogleMap.jsx'
import { paymentLabel } from '../../data/payment.js'

const Row = ({ label, value, strong }) => (
  <div className={`flex justify-between ${strong ? 'text-base font-bold text-forest-dark' : 'text-ink/65'}`}>
    <span>{label}</span><span className="tabular-nums">{value}</span>
  </div>
)

/** One order: customer, items, totals and the status buttons. Slides in from the right. */
export default function OrderDetail({ order: o, onStatus, onDelete, onClose }) {
  const [busy, setBusy] = useState('')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [error, setError] = useState('')
  useLockScroll(true, onClose)

  const move = async (next) => {
    if (next === 'CANCELLED' && !confirmCancel) return setConfirmCancel(true)
    setBusy(next)
    setError('')
    const res = await onStatus(o.id, next)
    setBusy('')
    setConfirmCancel(false)
    if (res.error) setError(res.error)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" />
      <motion.aside
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="relative flex h-full w-full flex-col bg-white sm:max-w-lg" aria-label={`Order ${o.id}`}
      >
        <div className="flex items-center justify-between border-b border-lime-light px-5 py-4 sm:px-7">
          <div>
            <h2 className="font-display text-xl font-bold text-forest-dark">Order #{o.id}</h2>
            <p className="text-xs text-ink/50">Placed {when(o.createdAt)} · {paymentLabel(o).toLowerCase()}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-xl text-ink/60 hover:bg-paper"><X size={20} /></button>
        </div>

        <div data-lenis-prevent className="scroll-thin flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
          <section className="space-y-2 rounded-2xl bg-paper p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold text-ink"><User size={16} className="text-forest" /> {o.customer}</p>
            <a href={`tel:${o.phone}`} className="flex items-center gap-2 text-ink/70 hover:text-forest"><Phone size={16} className="text-forest" /> {o.phone}</a>
            <p className="flex items-start gap-2 text-ink/70"><MapPin size={16} className="mt-0.5 shrink-0 text-forest" /> {o.address}</p>
            {o.lat != null && <GoogleMap lat={o.lat} lng={o.lng} />}
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/50">Items</h3>
            <ul className="divide-y divide-lime-light text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-2.5">
                  <span className="min-w-0"><span className="block truncate font-medium text-ink">{i.name}</span><span className="text-xs text-ink/50">{i.qty} × {formatPrice(i.price)}</span></span>
                  <span className="font-semibold tabular-nums text-ink">{formatPrice(i.qty * i.price)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 border-t border-lime-light pt-3 text-sm">
              <Row label="Subtotal" value={formatPrice(o.subtotal)} />
              <Row label="Delivery" value={o.delivery ? formatPrice(o.delivery) : 'Free'} />
              <Row label="Total" value={formatPrice(o.total)} strong />
            </div>
          </section>

          <section>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink/50">Status</h3>
              <StatusBadge status={o.status} />
            </div>
            {isFinal(o.status) ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3 text-sm text-ink/60">
                <p>This order is {STATUS[o.status].label.toLowerCase()}, so its status can’t change any more.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {ORDER_STATUSES.filter((s) => s !== o.status).map((s) => (
                  <button
                    key={s}
                    onClick={() => move(s)}
                    disabled={!!busy}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ring-inset transition disabled:opacity-50 ${s === 'CANCELLED' ? 'bg-red-50 text-red-700 ring-red-200 hover:bg-red-100' : 'bg-white text-forest-dark ring-sage hover:bg-lime-light'}`}
                  >
                    {busy === s ? <LoaderCircle size={16} className="animate-spin" /> : <span className={`size-2 rounded-full ${STATUS[s].dot}`} />} {STATUS[s].label}
                  </button>
                ))}
              </div>
            )}
            {confirmCancel && (
              <div role="alert" className="mt-3 rounded-xl bg-red-50 p-4 text-sm text-red-800">
                Cancel order #{o.id}? Its items go back into stock and it can’t be reopened.
                <div className="mt-3 flex gap-2">
                  <button onClick={() => setConfirmCancel(false)} className="rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-red-200">Keep order</button>
                  <button onClick={() => move('CANCELLED')} disabled={!!busy} className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white disabled:opacity-60">Yes, cancel it</button>
                </div>
              </div>
            )}
            {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <button onClick={() => onDelete(o)} className="mt-4 flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-600 ring-1 ring-red-200 transition hover:bg-red-50"><Trash2 size={15} /> Delete order</button>
          </section>
        </div>
      </motion.aside>
    </div>
  )
}
