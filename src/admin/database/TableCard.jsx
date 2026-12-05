import { useState } from 'react'
import { ChevronDown, Table2 } from 'lucide-react'
import Columns from './Columns.jsx'
import Rows from './Rows.jsx'

const num = new Intl.NumberFormat('en-AE')

/** One table: what it is for and how many rows; open it for its columns, links and newest rows. */
export default function TableCard({ table: t, open: startOpen = false }) {
  const [open, setOpen] = useState(startOpen)
  return (
    <section id={`table-${t.model}`} className={`rounded-2xl bg-white shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)] ${t.parent ? 'lg:ml-8' : ''}`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full cursor-pointer items-center gap-4 p-5 text-left sm:p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime-light text-forest"><Table2 size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-lg font-bold text-forest-dark">{t.label}</span>
            <span className="font-mono text-xs text-ink/45">&quot;{t.model}&quot; · {t.columns.length} columns</span>
          </span>
          <span className="block text-sm text-ink/60">{t.about}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-display text-xl font-bold tabular-nums text-forest-dark">{num.format(t.count)}</span>
          <span className="text-xs text-ink/50">row{t.count === 1 ? '' : 's'}</span>
        </span>
        <ChevronDown size={20} className={`shrink-0 text-ink/40 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-lime-light p-5 sm:p-6">
          <Columns columns={t.columns} />
          {t.relations.length > 0 && (
            <p className="flex flex-wrap gap-2 text-xs">
              <span className="font-semibold text-ink/60">Links:</span>
              {t.relations.map((r) => (
                <a key={r.name} href={`#table-${r.model}`} className="rounded-full bg-paper px-2.5 py-1 font-mono text-ink/70 hover:bg-lime-light hover:text-forest">
                  {r.name} → {r.model}{r.many ? '[]' : ''}
                </a>
              ))}
            </p>
          )}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-ink/70">{t.rows.length === 1 ? 'Newest row' : `Newest ${t.rows.length} rows`}</h3>
            <Rows columns={t.columns} rows={t.rows} />
          </div>
        </div>
      )}
    </section>
  )
}
