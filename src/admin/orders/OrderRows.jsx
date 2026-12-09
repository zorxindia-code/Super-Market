import { ChevronRight, Trash2 } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { paymentShort } from '../../data/payment.js'
import { StatusBadge } from './StatusBadge.jsx'

export const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })
const units = (o) => o.items.reduce((s, i) => s + i.qty, 0)

/** Orders as a table on desktop (sticky header) and as cards on phones. Clicking one opens it; the bin deletes it (after a confirm). */
export default function OrderRows({ orders, onOpen, onDelete }) {
  return (
    <>
      <div className="hidden overflow-clip rounded-2xl bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-lime-light text-xs uppercase tracking-wider text-ink/55">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Order</th>
              <th className="px-4 py-3.5 font-semibold">Customer</th>
              <th className="px-4 py-3.5 font-semibold">Items</th>
              <th className="px-4 py-3.5 font-semibold">Placed</th>
              <th className="px-4 py-3.5 font-semibold">Status</th>
              <th className="px-4 py-3.5 text-right font-semibold">Total</th>
              <th className="w-24 px-3 py-3.5"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lime-light">
            {orders.map((o) => (
              <tr key={o.id} onClick={() => onOpen(o)} className="cursor-pointer hover:bg-paper/70">
                <td className="px-5 py-3.5 font-semibold text-forest-dark">#{o.id}</td>
                <td className="px-4 py-3.5">
                  <span className="block max-w-[220px] truncate font-medium text-ink">{o.customer}</span>
                  <span className="text-xs text-ink/50">{o.phone}</span>
                </td>
                <td className="px-4 py-3.5 text-ink/70">{units(o)} item{units(o) === 1 ? '' : 's'}</td>
                <td className="whitespace-nowrap px-4 py-3.5 text-ink/60">{when(o.createdAt)}</td>
                <td className="px-4 py-3.5"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-forest-dark">{formatPrice(o.total)}<span className="block text-[11px] font-medium text-ink/45">{paymentShort(o)}</span></td>
                <td className="px-3 py-3.5">
                  <div className="flex justify-end gap-1">
                  <button onClick={(e) => { e.stopPropagation(); onDelete(o) }} aria-label={`Delete order ${o.id}`} title="Delete order" className="grid size-8 place-items-center rounded-lg text-ink/45 hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={17} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onOpen(o) }} aria-label={`Open order ${o.id}`} className="grid size-8 place-items-center rounded-lg text-ink/45 hover:bg-lime-light hover:text-forest">
                    <ChevronRight size={18} />
                  </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
        {orders.map((o) => (
          <button key={o.id} onClick={() => onOpen(o)} className="flex flex-col gap-2 rounded-2xl bg-white p-4 text-left shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)]">
            <span className="flex items-center justify-between gap-2">
              <span className="font-semibold text-forest-dark">#{o.id}</span>
              <StatusBadge status={o.status} />
            </span>
            <span className="truncate font-medium text-ink">{o.customer}</span>
            <span className="flex items-end justify-between gap-2 text-xs text-ink/55">
              <span>{when(o.createdAt)} · {units(o)} item{units(o) === 1 ? '' : 's'} · {paymentShort(o)}</span>
              <span className="text-base font-semibold tabular-nums text-forest-dark">{formatPrice(o.total)}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
