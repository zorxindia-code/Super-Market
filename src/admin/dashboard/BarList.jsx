import { motion } from 'motion/react'
import Panel, { Empty } from './Panel.jsx'

/**
 * Horizontal bars, one per category, longest first. One measure, one colour: the value is
 * printed beside each bar, so it reads without hovering.
 */
export default function BarList({ title, note, rows, format, empty }) {
  const max = Math.max(...rows.map((r) => r.value), 0)
  return (
    <Panel title={title} note={note}>
      {max === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.name} title={`${r.name}: ${format(r.value)}`}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate text-ink/75">{r.name}</span>
                <span className="shrink-0 font-semibold tabular-nums text-forest-dark">{format(r.value)}</span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-lime-light">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(r.value / max) * 100}%` }}
                  transition={{ delay: i * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-forest"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
