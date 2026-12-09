import { useState } from 'react'
import { LoaderCircle, Trash2 } from 'lucide-react'
import Dialog from './Dialog.jsx'

/**
 * "Delete …?" confirmation shared by the admin pages. On phones it's a bottom sheet with a grab
 * handle and full-width buttons, Delete above Cancel (the button nearest the thumb is the safe one,
 * so a slip doesn't delete); from `sm` up a small centred card with the buttons side by side.
 * `media` is what sits on top: a product photo, or the plain trash icon by default. `children` go
 * under the text (e.g. an extra option).
 */
export default function ConfirmDialog({ id, title, text, media, confirmLabel = 'Delete', onConfirm, onClose, children }) {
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
    <Dialog labelledBy={id} role="alertdialog" width="sm:max-w-sm" onClose={onClose} className="px-5 pb-6 pt-3 text-center sm:p-6">
      <span aria-hidden="true" className="mx-auto mb-5 block h-1.5 w-10 shrink-0 rounded-full bg-ink/15 sm:hidden" />
      {media ?? <span className="mx-auto grid size-16 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600"><Trash2 size={26} /></span>}
      <h2 id={id} className="mt-5 break-words font-display text-xl font-bold leading-snug text-forest-dark">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-ink/60 sm:text-sm">{text}</p>
      {children}
      {/* Not .btn: its px-6 makes the pair overflow a narrow phone */}
      <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:gap-3">
        <button onClick={onClose} className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-sage px-3 font-medium text-ink/70 transition hover:bg-paper">Cancel</button>
        <button onClick={go} disabled={busy} className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-60">
          {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Trash2 size={18} />} {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
