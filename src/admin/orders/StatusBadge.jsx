import { ORDER_STATUSES, STATUS } from '../../data/orderStatus.js'

/** Coloured pill with the order's status. */
export function StatusBadge({ status, className = '' }) {
  const s = STATUS[status] ?? STATUS.PENDING
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${s.badge} ${className}`}>
      <span className={`size-1.5 rounded-full ${s.dot}`} /> {s.label}
    </span>
  )
}

/** "All" plus one tab per status, each with its number of orders. Scrolls sideways on phones. */
export function StatusTabs({ value, counts, onChange }) {
  const tabs = ['ALL', ...ORDER_STATUSES]
  return (
    <div role="tablist" aria-label="Filter by status" className="scroll-thin -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      {tabs.map((t) => (
        <button
          key={t}
          role="tab"
          aria-selected={value === t}
          onClick={() => onChange(t)}
          className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition ${value === t ? 'bg-forest-dark text-white' : 'bg-white text-ink/70 hover:text-forest'}`}
        >
          {t === 'ALL' ? 'All' : STATUS[t].label}
          <span className={`rounded-full px-1.5 text-xs tabular-nums ${value === t ? 'bg-white/20' : 'bg-paper'}`}>{counts?.[t] ?? 0}</span>
        </button>
      ))}
    </div>
  )
}
