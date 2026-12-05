import { useState } from 'react'
import { Check, LoaderCircle, Pencil, Trash2, X } from 'lucide-react'

const iconBtn = 'grid size-9 shrink-0 place-items-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-35'

/**
 * One category: its name and product count, with rename (inline, Enter saves, Esc cancels)
 * and delete (only while no product uses it). `onRename` resolves to an error message or nothing.
 */
export default function CategoryRow({ category: c, busy, onRename, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(c.name)
  const [error, setError] = useState('')

  const start = () => {
    setName(c.name)
    setError('')
    setEditing(true)
  }
  const save = async (e) => {
    e.preventDefault()
    const err = await onRename(c, name)
    if (err) setError(err)
    else setEditing(false)
  }

  if (editing) {
    return (
      <li className="py-2.5">
        <form onSubmit={save} className="flex items-center gap-1.5 sm:gap-2">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), setEditing(false))}
            maxLength={40}
            aria-label={`New name for ${c.name}`}
            aria-invalid={!!error}
            className={`min-w-0 flex-1 rounded-lg border bg-white px-3 py-2 text-base outline-none focus:border-forest focus:ring-4 focus:ring-forest/10 ${error ? 'border-red-300' : 'border-sage'}`}
          />
          <button disabled={busy || name.trim().length < 2} aria-label="Save name" className={`${iconBtn} bg-forest text-white hover:bg-forest-dark`}>
            {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />}
          </button>
          <button type="button" onClick={() => setEditing(false)} aria-label="Cancel rename" className={`${iconBtn} bg-paper text-ink/60 hover:bg-sage`}>
            <X size={16} />
          </button>
        </form>
        {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
        {!error && c.products > 0 && <p className="mt-1 text-xs text-ink/50">Its {c.products} product{c.products === 1 ? '' : 's'} move to the new name.</p>}
      </li>
    )
  }

  return (
    <li className="flex items-center justify-between gap-2 py-2.5 sm:gap-3">
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-ink">{c.name}</span>
        <span className="text-xs text-ink/50">{c.products} product{c.products === 1 ? '' : 's'}</span>
      </span>
      <button onClick={start} aria-label={`Rename ${c.name}`} title="Rename category" className={`${iconBtn} bg-lime-light text-forest hover:bg-forest hover:text-white`}>
        <Pencil size={16} />
      </button>
      <button
        onClick={() => onDelete(c)}
        disabled={c.products > 0 || busy}
        aria-label={`Delete ${c.name}`}
        title={c.products > 0 ? 'Move or delete its products first' : 'Delete category'}
        className={`${iconBtn} bg-red-50 text-red-600 enabled:hover:bg-red-600 enabled:hover:text-white`}
      >
        {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
      </button>
    </li>
  )
}
