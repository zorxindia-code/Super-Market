import { formatPrice } from '../../data/products.js'
import Panel, { Empty } from './Panel.jsx'

/** Best sellers by revenue over the last 30 days. */
export default function TopProducts({ top }) {
  return (
    <Panel title="Top sellers" note="By revenue, last 30 days">
      {top.length === 0 ? (
        <Empty>Best sellers show up after the first orders.</Empty>
      ) : (
        <ol className="divide-y divide-lime-light">
          {top.map((p, i) => (
            <li key={p.name} className="flex items-center gap-3 py-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-lime-light text-xs font-bold text-forest">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{p.name}</span>
                <span className="text-xs text-ink/50">{p.qty} sold</span>
              </span>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-forest-dark">{formatPrice(p.revenue)}</span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}
