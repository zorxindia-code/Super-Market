import { useEffect, useState } from 'react'
import { CircleCheck, AlertCircle, LoaderCircle, X } from 'lucide-react'

const TONE = {
  wait: { icon: LoaderCircle, cls: 'bg-paper text-ink/70', spin: true },
  ok: { icon: CircleCheck, cls: 'bg-lime-light/50 text-forest-dark' },
  warn: { icon: AlertCircle, cls: 'bg-amber-50 text-amber-900' },
}

/**
 * Back from Stripe's payment page (/orders?paid=12 or ?unpaid=12): asks the server how it went (the
 * webhook may not have arrived yet) and says so above the orders. check(id) is useMyOrders' pay.
 */
export default function PaymentReturn({ check }) {
  const [note, setNote] = useState(null)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const id = Number(params.get('paid') || params.get('unpaid'))
    if (!id) return
    window.history.replaceState(null, '', '/orders') // a refresh shouldn't show this again
    setNote({ tone: 'wait', text: `Checking the payment for order #${id}…` })
    check(id, { go: false }).then((res) => {
      if (res.paid) setNote({ tone: 'ok', text: `Payment received for order #${id}. Thank you! We’ll start on it right away.` })
      else if (res.url) setNote({ tone: 'warn', text: `The payment for order #${id} isn’t finished. You can complete it below, or cancel the order.` })
      else setNote({ tone: 'warn', text: res.error || 'We couldn’t check the payment. Please refresh in a moment.' })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arriving back from Stripe
  }, [])
  if (!note) return null
  const t = TONE[note.tone]
  return (
    <div role="status" className={`flex items-start gap-3 rounded-xl px-4 py-3.5 text-sm ${t.cls}`}>
      <t.icon size={18} className={`mt-0.5 shrink-0 ${t.spin ? 'animate-spin' : ''}`} />
      <p className="flex-1">{note.text}</p>
      {note.tone !== 'wait' && <button onClick={() => setNote(null)} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100"><X size={16} /></button>}
    </div>
  )
}
