import { Plus, Trash2 } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { box } from './fields.jsx'

export const newLine = () => ({ key: Math.random().toString(36).slice(2), id: '', qty: 1, cost: '' })

/**
 * Product lines for a sale or a purchase: pick a product, how many, and (for purchases) the cost
 * price per unit. `errors` are the server's field errors ("items.0.qty" …).
 */
export default function LineEditor({ products, lines, setLines, withCost = false, errors = {} }) {
  const byId = new Map(products.map((p) => [p.id, p]))
  const change = (key, patch) => setLines(lines.map((l) => (l.key === key ? { ...l, ...patch } : l)))
  const remove = (key) => setLines(lines.length > 1 ? lines.filter((l) => l.key !== key) : [newLine()])

  return (
    <div className="space-y-3">
      {lines.map((l, i) => {
        const p = byId.get(Number(l.id))
        const err = errors[`items.${i}.qty`] || errors[`items.${i}.cost`] || errors[`items.${i}.id`]
        return (
          <div key={l.key} className="rounded-xl bg-paper p-3">
            <div className="flex gap-2">
              <select
                aria-label={`Product ${i + 1}`}
                value={l.id}
                onChange={(e) => change(l.key, { id: e.target.value })}
                className={`${box} mt-0 min-w-0 flex-1 cursor-pointer`}
              >
                <option value="">Choose a product…</option>
                {products.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} · {o.unit} · {formatPrice(o.price)} · {o.stock} in stock
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => remove(l.key)} aria-label={`Remove line ${i + 1}`} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-ink/45 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={18} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <label className="flex items-center gap-2">
                Qty
                <input type="number" min="1" inputMode="numeric" value={l.qty} onChange={(e) => change(l.key, { qty: e.target.value })} className={`${box} mt-0 w-24 py-2`} />
              </label>
              {withCost && (
                <label className="flex items-center gap-2">
                  Cost / unit (AED)
                  <input type="number" min="0" step="0.01" inputMode="decimal" value={l.cost} onChange={(e) => change(l.key, { cost: e.target.value })} className={`${box} mt-0 w-28 py-2`} />
                </label>
              )}
              {p && (
                <span className="ml-auto font-semibold tabular-nums text-forest-dark">
                  {formatPrice((withCost ? Number(l.cost) || 0 : p.price) * (Number(l.qty) || 0))}
                </span>
              )}
            </div>
            {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
          </div>
        )
      })}
      <button type="button" onClick={() => setLines([...lines, newLine()])} className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-forest hover:bg-lime-light">
        <Plus size={16} /> Add product
      </button>
    </div>
  )
}

/** Lines as the server wants them: chosen products only. */
export const toItems = (lines, withCost = false) =>
  lines.filter((l) => l.id).map((l) => ({ id: Number(l.id), qty: l.qty, ...(withCost && { cost: l.cost }) }))
