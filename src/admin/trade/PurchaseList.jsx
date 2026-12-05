import { PackagePlus } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { ListFooter, Panel, when } from './fields.jsx'

/** Purchases, newest first, with what came in on each. */
export default function PurchaseList({ list }) {
  return (
    <Panel title="Purchases" sub={`${list.total} purchase${list.total === 1 ? '' : 's'} from suppliers`}>
      {list.items.length === 0 ? (
        <p className="rounded-xl bg-paper p-6 text-center text-sm text-ink/55">No purchases yet. Record stock as it arrives.</p>
      ) : (
        <ul className="divide-y divide-lime-light">
          {list.items.map((p) => (
            <li key={p.id} className="flex gap-3 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-citrus/30 text-forest-dark"><PackagePlus size={18} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">
                  #{p.id} · {p.supplier}{p.invoiceNo ? ` · Invoice ${p.invoiceNo}` : ''}
                </span>
                <span className="block text-xs text-ink/55">{when(p.createdAt)}{p.note ? ` · ${p.note}` : ''}</span>
                <span className="mt-1 block text-xs text-ink/70">
                  {p.items.map((i) => `${i.qty} × ${i.name} @ ${formatPrice(i.cost)}`).join(' · ')}
                </span>
              </span>
              <span className="font-semibold tabular-nums text-forest-dark">{formatPrice(p.total)}</span>
            </li>
          ))}
        </ul>
      )}
      <ListFooter list={list} />
    </Panel>
  )
}
