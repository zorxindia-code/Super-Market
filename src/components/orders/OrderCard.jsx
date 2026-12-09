import { useState } from 'react'
import { ChevronDown, CreditCard, LoaderCircle } from 'lucide-react'
import StatusTracker from './StatusTracker.jsx'
import OrderActions from './OrderActions.jsx'
import { STATUS } from '../../data/orderStatus.js'
import { formatPrice } from '../../data/products.js'
import { awaitingPayment, paymentLabel } from '../../data/payment.js'

const AWAITING = { label: 'Awaiting payment', badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500 animate-pulse' }

/** A card order whose payment isn't finished: say so, and offer to go back to Stripe's page. */
function FinishPayment({ order, onPay }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const go = async () => {
    setBusy(true)
    const res = await onPay(order.id)
    setBusy(false)
    setError(res?.error || '')
  }
  return (
    <div className="rounded-xl bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
      <p>Your card payment isn’t finished. Please pay within 30 minutes of ordering, or the order is cancelled.</p>
      {error && <p role="alert" className="mt-2 font-medium text-red-700">{error}</p>}
      <button onClick={go} disabled={busy} className="btn mt-3 bg-forest text-white hover:bg-forest-dark disabled:opacity-60">
        {busy ? <LoaderCircle size={16} className="animate-spin" /> : <CreditCard size={16} />} Complete payment
      </button>
    </div>
  )
}

const when = (iso) => new Date(iso).toLocaleString('en-AE', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })

/** One of the shopper's orders: number, date, status badge, the progress steps, the items on demand, Cancel / Delete. */
export default function OrderCard({ order, onCancel, onDelete, onPay }) {
  const [open, setOpen] = useState(false)
  const unpaid = awaitingPayment(order)
  const s = unpaid ? AWAITING : STATUS[order.status]
  const count = order.items.reduce((n, i) => n + i.qty, 0)
  return (
    <article className="rounded-2xl border border-lime-light bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-forest-dark">Order #{order.id}</h2>
          <p className="text-sm text-ink/55" suppressHydrationWarning>Placed {when(order.createdAt)}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ring-1 ${s.badge}`}>
          <span className={`size-2 rounded-full ${s.dot}`} /> {s.label}
        </span>
      </header>

      <div className="mt-6">{unpaid ? <FinishPayment order={order} onPay={onPay} /> : <StatusTracker status={order.status} />}</div>

      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="mt-6 flex w-full items-center justify-between rounded-xl bg-paper px-4 py-3 text-left text-sm">
        <span>{count} {count === 1 ? 'item' : 'items'} · <b className="text-forest-dark">{formatPrice(order.total)}</b> · {paymentLabel(order)}</span>
        <ChevronDown size={18} className={`text-forest transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-1.5 px-1 text-sm">
          {order.items.map((i) => (
            <p key={i.id} className="flex justify-between gap-4"><span>{i.qty} × {i.name}</span><span>{formatPrice(i.qty * i.price)}</span></p>
          ))}
          <p className="flex justify-between border-t border-sage pt-1.5 text-ink/60"><span>Delivery</span><span>{order.delivery ? formatPrice(order.delivery) : 'Free'}</span></p>
          <p className="pt-1 text-ink/60">Deliver to: {order.address}</p>
        </div>
      )}
      <OrderActions order={order} onCancel={onCancel} onDelete={onDelete} />
    </article>
  )
}
