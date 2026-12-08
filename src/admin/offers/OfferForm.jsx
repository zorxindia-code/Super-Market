import { useState } from 'react'
import { motion } from 'motion/react'
import { LoaderCircle, Save, X } from 'lucide-react'
import { ActiveToggle, Field, TargetPicker, box } from './OfferFields.jsx'
import { today } from './offerStatus.js'
import { useLockScroll } from '../../hooks/useLockScroll.js'

const FIELDS = ['title', 'description', 'discount', 'target', 'category', 'productId', 'startsAt', 'endsAt', 'active']

/** The form's starting values: the offer being edited, or a new one running for the next week. */
function initial(offer, categories) {
  if (offer) {
    const target = offer.productId ? 'product' : offer.category ? 'category' : 'store'
    return { ...offer, description: offer.description || '', discount: String(offer.discount), category: offer.category || categories[0] || '', productId: offer.productId ? String(offer.productId) : '', target }
  }
  const end = new Date()
  end.setDate(end.getDate() + 7)
  const endDay = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`
  return { title: '', description: '', discount: '10', target: 'store', category: categories[0] || '', productId: '', startsAt: today(), endsAt: endDay, active: true }
}

/** Add / edit panel: slides in from the right on desktop, full screen on phones (like the product form). */
export default function OfferForm({ offer, categories, products, onSave, onClose }) {
  const [values, setValues] = useState(() => initial(offer, categories))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  useLockScroll(true, onClose)

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const cls = (k) => `${box} ${errors[k] ? 'border-red-300' : 'border-sage'}`

  const submit = async (e) => {
    e.preventDefault()
    const form = new FormData()
    for (const k of FIELDS) form.append(k, String(values[k]))
    setBusy(true)
    try {
      await onSave(form, offer?.id)
    } catch (err) {
      setErrors({ ...err.fields, form: err.message })
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" />
      <motion.form
        onSubmit={submit}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 34 }}
        className="relative flex h-full w-full flex-col bg-white sm:max-w-lg"
        aria-label={offer ? 'Edit offer' : 'Add offer'}
      >
        <div className="flex items-center justify-between border-b border-lime-light px-5 py-4 sm:px-7">
          <h2 className="font-display text-xl font-bold text-forest-dark">{offer ? 'Edit offer' : 'Add offer'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-xl text-ink/60 hover:bg-paper"><X size={20} /></button>
        </div>

        <div data-lenis-prevent className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
          <Field label="Offer title" error={errors.title}><input required minLength={2} maxLength={60} placeholder="Weekend fruit sale" value={values.title} onChange={set('title')} className={cls('title')} /></Field>
          <Field label="Description (optional)" error={errors.description}><textarea rows={2} maxLength={200} value={values.description} onChange={set('description')} className={`${cls('description')} resize-none`} /></Field>
          <Field label="Discount (%)" error={errors.discount}><input required type="number" min="1" max="90" step="1" inputMode="numeric" value={values.discount} onChange={set('discount')} className={cls('discount')} /></Field>
          <TargetPicker values={values} setValues={setValues} categories={categories} products={products} errors={errors} cls={cls} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts" error={errors.startsAt}><input required type="date" value={values.startsAt} onChange={set('startsAt')} className={cls('startsAt')} /></Field>
            <Field label="Ends" error={errors.endsAt}><input required type="date" min={values.startsAt} value={values.endsAt} onChange={set('endsAt')} className={cls('endsAt')} /></Field>
          </div>
          <ActiveToggle checked={values.active} onChange={set('active')} />
          {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>}
        </div>

        <div className="flex gap-3 border-t border-lime-light px-5 py-4 sm:px-7">
          <button type="button" onClick={onClose} className="btn flex-1 justify-center rounded-xl border border-sage px-4 text-ink/70 hover:bg-paper">Cancel</button>
          <button disabled={busy} className="btn flex-1 justify-center whitespace-nowrap rounded-xl bg-forest-dark px-4 font-semibold text-white hover:bg-forest disabled:opacity-60">
            {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />} {offer ? 'Save changes' : 'Add offer'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}
