import { useState } from 'react'
import { LoaderCircle, Trash2 } from 'lucide-react'
import Dialog from './Dialog.jsx'
import { img } from '../data/images.js'

/** "Delete this product?" dialog. Deleting can't be undone, so it always asks first. */
export default function ConfirmDelete({ product, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const go = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog labelledBy="del-title" role="alertdialog" width="sm:max-w-sm" onClose={onClose} className="p-5 text-center sm:p-6">
      <div className="relative mx-auto size-20">
        <img src={img(product.image, 160, 160)} alt="" className="size-full rounded-2xl object-cover" />
        <span className="absolute -bottom-2 -right-2 grid size-9 place-items-center rounded-full bg-red-600 text-white ring-4 ring-white"><Trash2 size={16} /></span>
      </div>
      <h2 id="del-title" className="mt-5 font-display text-lg font-bold text-forest-dark sm:text-xl">Delete “{product.name}”?</h2>
      <p className="mt-1.5 text-sm text-ink/60">It will be removed from the shop along with its photo. This can’t be undone.</p>
      {/* Not .btn: its px-6 makes the pair overflow a narrow phone */}
      <div className="mt-6 flex gap-2 sm:gap-3">
        <button onClick={onClose} className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-sage px-3 py-3 text-ink/70 transition hover:bg-paper">Cancel</button>
        <button onClick={go} disabled={busy} className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-60">
          {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Trash2 size={18} />} Delete
        </button>
      </div>
    </Dialog>
  )
}
