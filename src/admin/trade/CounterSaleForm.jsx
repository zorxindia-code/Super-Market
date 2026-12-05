import { useState } from 'react'
import { Banknote, CreditCard, LoaderCircle } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { callAction } from '../../lib/callAction.js'
import { ringUpSale } from '../../server/actions/trade.js'
import LineEditor, { newLine, toItems } from './LineEditor.jsx'
import { Field, Panel, box } from './fields.jsx'

const PAYMENTS = [
  { value: 'CASH', label: 'Cash', icon: Banknote },
  { value: 'CARD', label: 'Card', icon: CreditCard },
]

/** The till: products and quantities, cash or card, and (optionally) the customer's name and phone. */
export default function CounterSaleForm({ products, onSaved, onError }) {
  const [lines, setLines] = useState([newLine()])
  const [payment, setPayment] = useState('CASH')
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const price = new Map(products.map((p) => [p.id, p.price]))
  const total = lines.reduce((s, l) => s + (price.get(Number(l.id)) ?? 0) * (Number(l.qty) || 0), 0)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const res = await callAction(ringUpSale, { items: toItems(lines), payment, customer, phone })
    setBusy(false)
    setErrors(res.fields ?? {})
    if (res.error) return onError(res.error)
    setLines([newLine()])
    setCustomer('')
    setPhone('')
    onSaved(res.sale)
  }

  return (
    <Panel title="Counter sale" sub="Walk-in customers at the till. The stock goes down straight away.">
      <form onSubmit={submit} className="space-y-4">
        <LineEditor products={products} lines={lines} setLines={setLines} errors={errors} />
        {errors.items && <p className="text-xs text-red-600">{errors.items}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Customer name (optional)" error={errors.customer}>
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} maxLength={80} className={box} />
          </Field>
          <Field label="Phone (optional)" error={errors.phone}>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" maxLength={20} className={box} />
          </Field>
        </div>
        <div role="radiogroup" aria-label="Payment" className="grid grid-cols-2 gap-2">
          {PAYMENTS.map(({ value, label, icon: Icon }) => (
            <button key={value} type="button" role="radio" aria-checked={payment === value} onClick={() => setPayment(value)}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${payment === value ? 'border-forest bg-lime-light text-forest-dark' : 'border-sage text-ink/60 hover:bg-paper'}`}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </div>
        <button disabled={busy} className="btn w-full justify-center rounded-xl bg-forest-dark font-semibold text-white hover:bg-forest disabled:opacity-60">
          {busy && <LoaderCircle size={18} className="animate-spin" />} Complete sale · {formatPrice(total)}
        </button>
      </form>
    </Panel>
  )
}
