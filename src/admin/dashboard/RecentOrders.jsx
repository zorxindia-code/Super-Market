import Link from 'next/link'
import { formatPrice } from '../../data/products.js'
import { StatusBadge } from '../orders/StatusBadge.jsx'
import Panel, { Empty } from './Panel.jsx'

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })

/** The latest checkouts (cash on delivery, or paid by card). */
export default function RecentOrders({ orders, className }) {
  return (
    <Panel
      title="Recent orders"
      note="Newest first, UAE time"
      className={className}
      action={<Link href="/admin/orders" className="whitespace-nowrap text-sm font-semibold text-forest hover:underline">View all</Link>}
    >
      {orders.length === 0 ? (
        <Empty>No orders yet. They appear here when a customer checks out from the cart.</Empty>
      ) : (
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-ink/45">
              <tr>
                <th className="px-2 pb-2 font-semibold">Order</th>
                <th className="px-2 pb-2 font-semibold">Customer</th>
                <th className="px-2 pb-2 font-semibold">Placed</th>
                <th className="px-2 pb-2 font-semibold">Status</th>
                <th className="px-2 pb-2 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lime-light">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-2 py-2.5 font-semibold text-forest-dark">#{o.id}</td>
                  <td className="px-2 py-2.5">
                    <span className="block max-w-[180px] truncate text-ink">{o.customer}</span>
                    <span className="text-xs text-ink/50">{o.lines} product{o.lines === 1 ? '' : 's'}</span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-ink/60">{when(o.at)}</td>
                  <td className="px-2 py-2.5"><StatusBadge status={o.status} /></td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-forest-dark">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}
