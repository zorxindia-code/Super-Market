import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle, Plus, Tags, X } from 'lucide-react'
import CategoryRow from './CategoryRow.jsx'
import Dialog from './Dialog.jsx'
import { addCategory, deleteCategory, listCategories, renameCategory } from '../server/actions/categories.js'
import { callAction } from '../lib/callAction.js'

/** Add, rename and remove shop categories. A category can only be removed while no product uses it. */
export default function CategoryManager({ onClose, onToast }) {
  const router = useRouter()
  const [list, setList] = useState(null)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('') // '+' while adding, a name while deleting it

  const run = async (action, ...args) => {
    const res = await callAction(action, ...args)
    if (res?.unauthorized) router.replace('/admin/login')
    if (res?.categories) setList(res.categories)
    return res ?? {}
  }
  useEffect(() => {
    run(listCategories).then((r) => r.error && setError(r.error))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const add = async (e) => {
    e.preventDefault()
    setBusy('+')
    const res = await run(addCategory, name)
    setBusy('')
    if (res.error) return setError(res.error)
    setName('')
    setError('')
    onToast(`Category “${res.name}” added`)
  }
  // Returns the error to show under the field, or nothing when renamed
  const rename = async (c, next) => {
    setBusy(c.name)
    const res = await run(renameCategory, c.name, next)
    setBusy('')
    if (res.error) return res.error
    if (res.name !== c.name) {
      onToast(`“${c.name}” renamed to “${res.name}”`)
      router.refresh() // the product list and filters show the new name
    }
  }
  const remove = async (c) => {
    setBusy(c.name)
    const res = await run(deleteCategory, c.name)
    setBusy('')
    if (res.error) onToast(res.error, 'error')
    else onToast(`Category “${c.name}” deleted`)
  }

  return (
    <Dialog labelledBy="cat-title" onClose={onClose}>
      <div className="flex items-center justify-between gap-2 border-b border-lime-light px-4 py-4 sm:px-6">
        <h2 id="cat-title" className="flex min-w-0 items-center gap-2 font-display text-lg font-bold text-forest-dark sm:text-xl">
          <Tags size={20} className="shrink-0" /> Categories
        </h2>
        <button onClick={onClose} aria-label="Close" className="grid size-10 shrink-0 place-items-center rounded-xl text-ink/60 hover:bg-paper"><X size={20} /></button>
      </div>

      <form onSubmit={add} className="px-4 pt-5 sm:px-6">
        <label htmlFor="new-cat" className="text-sm font-medium text-ink/80">New category</label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="new-cat"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="e.g. Frozen Foods"
            aria-invalid={!!error}
            className={`min-w-0 flex-1 rounded-xl border bg-white px-3.5 py-2.5 text-base outline-none focus:border-forest focus:ring-4 focus:ring-forest/10 ${error ? 'border-red-300' : 'border-sage'}`}
          />
          {/* Not .btn: that sets px-6, which is too wide next to the field on a small phone */}
          <button
            disabled={busy === '+' || name.trim().length < 2}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-forest-dark px-3.5 font-semibold text-white transition hover:bg-forest disabled:opacity-50 sm:px-4"
          >
            {busy === '+' ? <LoaderCircle size={18} className="animate-spin" /> : <Plus size={18} />} Add
          </button>
        </div>
        {error && <p role="alert" className="mt-1.5 text-xs text-red-600">{error}</p>}
      </form>

      <ul data-lenis-prevent className="scroll-thin mt-4 min-h-0 flex-1 divide-y divide-lime-light overflow-y-auto px-4 pb-5 sm:px-6">
        {!list
          ? Array.from({ length: 5 }, (_, i) => <li key={i} className="py-3"><div className="shimmer h-4 w-1/2 rounded-full" /></li>)
          : list.map((c) => (
              <CategoryRow key={c.name} category={c} busy={busy === c.name} onRename={rename} onDelete={remove} />
            ))}
      </ul>
    </Dialog>
  )
}
