import { Store, Truck } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { ListFooter, Panel, when } from './fields.jsx'

const CHANNEL = {
  ONLINE: { label: 'Delivered order', icon: Truck, tone: 'bg-sky-50 text-sky-700' },
  COUNTER: { label: 'Counter', icon: Store, tone: 'bg-lime-light text-forest' },
}

/** Every sale, newest first: delivered orders and counter sales. */
export default function SalesList({ list }) {
  return (
    <Panel title="Sales" sub={`${list.total} sale${list.total === 1 ? '' : 's'}: delivered orders and counter sales`}>
      {list.items.length === 0 ? (
        <p className="rounded-xl bg-paper p-6 text-center text-sm text-ink/55">No sales yet. Ring one up, or mark an order Delivered.</p>
      ) : (
        <ul className="divide-y divide-lime-light">
          {list.items.map((s) => {
            const c = CHANNEL[s.channel]
            const units = s.items.reduce((n, i) => n + i.qty, 0)
            return (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${c.tone}`}><c.icon size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">
                    Sale #{s.id} · {c.label}{s.orderId ? ` #${s.orderId}` : ''}
                  </span>
                  <span className="block truncate text-xs text-ink/55">
                    {when(s.createdAt)} · {units} item{units === 1 ? '' : 's'} · {s.payment === 'CARD' ? 'Card' : 'Cash'}
                    {s.user ? ` · ${s.user.name}` : ''}
                  </span>
                </span>
                <span className="font-semibold tabular-nums text-forest-dark">{formatPrice(s.total)}</span>
              </li>
            )
          })}
        </ul>
      )}
      <ListFooter list={list} />
    </Panel>
  )
}
