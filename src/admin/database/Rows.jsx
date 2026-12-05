/** A cell as short text: long values are cut, empty ones show a dash. */
const cell = (v) => {
  if (v === null || v === undefined || v === '') return '—'
  const s = typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v)
    ? new Date(v).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })
    : String(v)
  return s.length > 48 ? `${s.slice(0, 47)}…` : s
}

/** The newest rows of a table, every column, scrolling sideways when wide. */
export default function Rows({ columns, rows }) {
  if (rows.length === 0) return <p className="rounded-xl bg-paper p-4 text-center text-sm text-ink/55">No rows yet.</p>
  return (
    <div className="overflow-x-auto rounded-xl border border-lime-light" data-lenis-prevent>
      <table className="w-full text-left text-xs">
        <thead className="bg-paper text-ink/55">
          <tr>{columns.map((c) => <th key={c.name} className="whitespace-nowrap px-3 py-2 font-mono font-semibold">{c.name}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-lime-light">
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c.name} title={r[c.name] == null ? '' : String(r[c.name])} className="whitespace-nowrap px-3 py-2 text-ink/75">{cell(r[c.name])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
