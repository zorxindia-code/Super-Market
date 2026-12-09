import { useState } from 'react'
import { LoaderCircle, Save, Truck } from 'lucide-react'
import { updateDelivery } from '../../server/actions/settings.js'
import { callAction } from '../../lib/callAction.js'
import { deliveryFee, deliveryNote } from '../../data/delivery.js'
import { formatPrice } from '../../data/products.js'
import { Field, box } from '../offers/OfferFields.jsx'

const text = (n) => (n == null ? '' : String(n))
const EXAMPLES = [40, 150]

/** Delivery charge per order and the subtotal from which delivery is free (empty = never free). */
export default function DeliveryForm({ initial, onSaved }) {
  const [values, setValues] = useState({ fee: text(initial.fee), freeFrom: text(initial.freeFrom) })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const cls = (k) => `${box} ${errors[k] ? 'border-red-300' : 'border-sage'}`
  // Live preview of the rule being typed (only once both numbers make sense)
  const rule = { fee: Number(values.fee), freeFrom: values.freeFrom === '' ? null : Number(values.freeFrom) }
  const valid = values.fee !== '' && rule.fee >= 0 && (rule.freeFrom == null || rule.freeFrom >= 0)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const res = await callAction(updateDelivery, values)
    setBusy(false)
    if (res?.unauthorized) return window.location.assign('/admin/login')
    if (!res?.delivery) return setErrors({ ...res?.fields, form: res?.error || 'Could not save. Please try again.' })
    setErrors({})
    setValues({ fee: text(res.delivery.fee), freeFrom: text(res.delivery.freeFrom) })
    onSaved()
  }

  return (
    <form onSubmit={submit} onChange={() => errors.form && setErrors({})} noValidate className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-lime-light text-forest"><Truck size={20} /></span>
        <div>
          <h2 className="font-semibold text-forest-dark">Delivery charge</h2>
          <p className="text-sm text-ink/55">Added to every order at checkout</p>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Charge per order (AED)" error={errors.fee}>
          <input name="fee" inputMode="decimal" type="number" min="0" step="0.01" value={values.fee} onChange={set('fee')} className={cls('fee')} />
        </Field>
        <Field label="Free delivery from (AED)" error={errors.freeFrom}>
          <input name="freeFrom" inputMode="decimal" type="number" min="0" step="0.01" placeholder="Never free" value={values.freeFrom} onChange={set('freeFrom')} className={cls('freeFrom')} />
        </Field>
      </div>
      <p className="mt-2 text-xs text-ink/50">Leave “Free delivery from” empty to always charge. Set the charge to 0 for free delivery on every order.</p>
      {valid && (
        <div className="mt-4 rounded-xl bg-paper px-4 py-3 text-sm text-ink/70">
          <p className="font-medium text-forest-dark">Customers see: {deliveryNote(rule)}</p>
          {EXAMPLES.map((sub) => (
            <p key={sub}>Cart of {formatPrice(sub)} → delivery {deliveryFee(sub, rule) ? formatPrice(deliveryFee(sub, rule)) : 'free'}</p>
          ))}
        </div>
      )}
      {errors.form && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>}
      <button disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-dark px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest disabled:opacity-60">
        {busy ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />} Save
      </button>
    </form>
  )
}
