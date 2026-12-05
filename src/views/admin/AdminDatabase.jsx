'use client'

import AdminShell from '../../admin/AdminShell.jsx'
import TableCard from '../../admin/database/TableCard.jsx'

const num = new Intl.NumberFormat('en-AE')

/** Every table in the database: columns, keys, links, row counts and the newest rows (read live). */
export default function AdminDatabase({ admin, tables }) {
  const rows = tables.reduce((s, t) => s + t.count, 0)
  return (
    <AdminShell email={admin.email}>
      <div>
        <p className="text-sm text-ink/55">PostgreSQL · read live on every visit · password hashes are never shown</p>
        <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Database</h1>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <span className="rounded-full bg-forest-dark px-3.5 py-1.5 text-sm font-semibold text-white">{tables.length} tables · {num.format(rows)} rows</span>
        {tables.filter((t) => !t.parent).map((t) => (
          <a key={t.model} href={`#table-${t.model}`} className="rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-forest hover:bg-lime-light">
            {t.label} <span className="tabular-nums text-ink/45">{num.format(t.count)}</span>
          </a>
        ))}
      </div>
      <div className="mt-6 space-y-3">
        {tables.map((t, i) => <TableCard key={t.model} table={t} open={i === 0} />)}
      </div>
    </AdminShell>
  )
}
