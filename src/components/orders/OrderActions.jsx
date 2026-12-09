import { useState } from 'react'
import { LoaderCircle, Trash2, XCircle } from 'lucide-react'

const ASK = {
  cancel: { q: 'Cancel this order?', yes: 'Yes, cancel', no: 'Keep it' },
  delete: { q: 'Remove this order from My Orders?', yes: 'Yes, remove', no: 'Keep it' },
}

/**
 * Cancel (only while pending: once the shop confirms, the customer has to call) and Delete (only
 * cancelled or delivered orders; it leaves My Orders only). Each asks once before doing it.
 */
export default function OrderActions({ order, onCancel, onDelete }) {
  const [asking, setAsking] = useState(null) // 'cancel' | 'delete'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canCancel = order.status === 'PENDING'
  const canDelete = order.status === 'CANCELLED' || order.status === 'DELIVERED'
  if (!canCancel && !canDelete) return null

  const go = async () => {
    setBusy(true)
    const res = await (asking === 'cancel' ? onCancel : onDelete)(order.id)
    setBusy(false)
    setAsking(null)
    setError(res?.error || '')
  }

  if (asking) {
    const a = asking === 'cancel' && order.paidAt ? { ...ASK.cancel, q: 'Cancel this order? Your card payment will be refunded.' } : ASK[asking]
    return (
      <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
        <span className="flex-1 font-medium">{a.q}</span>
        <button onClick={() => setAsking(null)} className="rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-red-200">{a.no}</button>
        <button onClick={go} disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white disabled:opacity-60">
          {busy && <LoaderCircle size={14} className="animate-spin" />} {a.yes}
        </button>
      </div>
    )
  }
  return (
    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
      {error && <p role="alert" className="mr-auto text-sm text-red-700">{error}</p>}
      {canCancel && (
        <button onClick={() => setAsking('cancel')} className="inline-flex items-center gap-1.5 rounded-xl border border-sage px-4 py-2 text-sm font-medium text-ink/75 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700">
          <XCircle size={16} /> Cancel order
        </button>
      )}
      {canDelete && (
        <button onClick={() => setAsking('delete')} className="inline-flex items-center gap-1.5 rounded-xl border border-sage px-4 py-2 text-sm font-medium text-ink/75 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700">
          <Trash2 size={16} /> Delete
        </button>
      )}
    </div>
  )
}
