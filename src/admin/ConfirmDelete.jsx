import { useState } from 'react'
import { motion } from 'motion/react'
import { LoaderCircle, Trash2 } from 'lucide-react'
import { img } from '../data/images.js'
import { useLockScroll } from '../hooks/useLockScroll.js'

/** "Delete this product?" dialog. Deleting can't be undone, so it always asks first. */
export default function ConfirmDelete({ product, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  useLockScroll(true, onClose)
  const go = async () => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-end p-0 sm:place-items-center sm:p-6" role="alertdialog" aria-modal="true" aria-labelledby="del-title">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="relative w-full rounded-t-3xl bg-white p-6 text-center sm:max-w-sm sm:rounded-3xl"
      >
        <div className="relative mx-auto size-20">
          <img src={img(product.image, 160, 160)} alt="" className="size-full rounded-2xl object-cover" />
          <span className="absolute -bottom-2 -right-2 grid size-9 place-items-center rounded-full bg-red-600 text-white ring-4 ring-white"><Trash2 size={16} /></span>
        </div>
        <h2 id="del-title" className="mt-5 font-display text-xl font-bold text-forest-dark">Delete “{product.name}”?</h2>
        <p className="mt-1.5 text-sm text-ink/60">It will be removed from the shop along with its photo. This can’t be undone.</p>
        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="btn flex-1 justify-center rounded-xl border border-sage text-ink/70 hover:bg-paper">Cancel</button>
          <button onClick={go} disabled={busy} className="btn flex-1 justify-center rounded-xl bg-red-600 font-semibold text-white hover:bg-red-700 disabled:opacity-60">
            {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Trash2 size={18} />} Delete
          </button>
        </div>
      </motion.div>
    </div>
  )
}
