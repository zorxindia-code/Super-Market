import { KeyRound, Link2 } from 'lucide-react'

/** A table's columns: name, Postgres type, null or not, key, link to another table, and default. */
export default function Columns({ columns }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-lime-light" data-lenis-prevent>
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-lime-light text-xs uppercase tracking-wider text-ink/55">
          <tr>
            <th className="px-4 py-2.5 font-semibold">Column</th>
            <th className="px-3 py-2.5 font-semibold">Type</th>
            <th className="px-3 py-2.5 font-semibold">Null</th>
            <th className="px-3 py-2.5 font-semibold">Key</th>
            <th className="px-3 py-2.5 font-semibold">Default</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-lime-light">
          {columns.map((c) => (
            <tr key={c.name}>
              <td className="px-4 py-2 font-mono text-[13px] font-semibold text-forest-dark">{c.name}</td>
              <td className="px-3 py-2 font-mono text-[13px] text-ink/70">{c.type}</td>
              <td className="px-3 py-2 text-ink/60">{c.nullable ? 'Yes' : 'No'}</td>
              <td className="px-3 py-2">
                <span className="flex flex-wrap gap-1">
                  {c.key && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-citrus/40 px-2 py-0.5 text-xs font-semibold text-forest-dark">
                      <KeyRound size={11} /> {c.key}
                    </span>
                  )}
                  {c.fk && (
                    <span title={`On delete: ${c.fk.onDelete}`} className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                      <Link2 size={11} /> FK → {c.fk.model}.{c.fk.field}
                    </span>
                  )}
                </span>
              </td>
              <td className="px-3 py-2 font-mono text-[13px] text-ink/55">{c.default ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
