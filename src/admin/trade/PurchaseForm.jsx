import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { callAction } from '../../lib/callAction.js'
import { recordPurchase } from '../../server/actions/trade.js'
import LineEditor, { newLine, toItems } from './LineEditor.jsx'
import { Field, Panel, box } from './fields.jsx'

const EMPTY = { supplier: '', supplierPhone: '', invoiceNo: '', note: '' }

/** Stock bought from a supplier: who, the invoice, and each product's units and cost price. */
export default function PurchaseForm({ products, onSaved, onError }) {
  const [form, setForm] = useState(EMPTY)
  const [lines, setLines] = useState([newLine()])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const total = lines.reduce((s, l) => s + (l.id ? (Number(l.cost) || 0) * (Number(l.qty) || 0) : 0), 0)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const res = await callAction(recordPurchase, { ...form, items: toItems(lines, true) })
    setBusy(false)
    setErrors(res.fields ?? {})
    if (res.error) return onError(res.error)
    setForm(EMPTY)
    setLines([newLine()])
    onSaved(res.purchase)
  }

  return (
    <Panel title="New purchase" sub="Stock bought from a supplier. Saving it adds the units to the shelf.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Supplier" error={errors.supplier}>
            <input value={form.supplier} onChange={set('supplier')} maxLength={80} required className={box} />
          </Field>
          <Field label="Supplier phone (optional)" error={errors.supplierPhone}>
            <input value={form.supplierPhone} onChange={set('supplierPhone')} inputMode="tel" maxLength={20} className={box} />
          </Field>
          <Field label="Invoice no. (optional)" error={errors.invoiceNo}>
            <input value={form.invoiceNo} onChange={set('invoiceNo')} maxLength={40} className={box} />
          </Field>
          <Field label="Note (optional)" error={errors.note}>
            <input value={form.note} onChange={set('note')} maxLength={200} className={box} />
          </Field>
        </div>
        <LineEditor products={products} lines={lines} setLines={setLines} withCost errors={errors} />
        {errors.items && <p className="text-xs text-red-600">{errors.items}</p>}
        <button disabled={busy} className="btn w-full justify-center rounded-xl bg-forest-dark font-semibold text-white hover:bg-forest disabled:opacity-60">
          {busy && <LoaderCircle size={18} className="animate-spin" />} Save purchase · {formatPrice(total)}
        </button>
      </form>
    </Panel>
  )
}
