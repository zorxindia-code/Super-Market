import Link from 'next/link'
import { ArrowRight, CircleAlert, CircleCheck } from 'lucide-react'
import { LOW_STOCK } from '../../data/products.js'
import { img } from '../../data/images.js'
import Panel from './Panel.jsx'

/** Products at or below the low-stock line, emptiest first, with a way to restock them. */
export default function LowStock({ stock }) {
  const more = (
    <Link href="/admin/products" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-forest hover:underline">
      Manage <ArrowRight size={13} />
    </Link>
  )
  return (
    <Panel title="Low stock" note={`${LOW_STOCK} units or fewer`} action={more}>
      {stock.low.length === 0 ? (
        <p className="flex flex-1 items-center justify-center gap-2 py-8 text-sm text-forest"><CircleCheck size={18} /> Everything is well stocked</p>
      ) : (
        <ul className="divide-y divide-lime-light">
          {stock.low.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2.5">
              <img src={img(p.image, 80, 80)} alt="" loading="lazy" className="size-9 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{p.name}</span>
                <span className="text-xs text-ink/50">{p.unit}</span>
              </span>
              <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${p.stock === 0 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>
                <CircleAlert size={12} /> {p.stock === 0 ? 'Sold out' : `${p.stock} left`}
              </span>
            </li>
          ))}
        </ul>
      )}
      {stock.lowCount > stock.low.length && <p className="mt-3 text-xs text-ink/50">+ {stock.lowCount - stock.low.length} more running low</p>}
    </Panel>
  )
}
