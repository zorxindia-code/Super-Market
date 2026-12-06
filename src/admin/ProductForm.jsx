import { useState } from 'react'
import { motion } from 'motion/react'
import { LoaderCircle, Save, X } from 'lucide-react'
import ImagePicker from './ImagePicker.jsx'
import CategorySelect from './CategorySelect.jsx'
import { useLockScroll } from '../hooks/useLockScroll.js'

const EMPTY = { name: '', unit: '', price: '', mrp: '', category: 'Fruits', tag: '', featured: false, stock: '50' }
const box = 'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10'

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

/** Add / edit panel: slides in from the right on desktop, full screen on phones. */
export default function ProductForm({ product, categories, onSave, onClose }) {
  const [values, setValues] = useState(product ? { ...EMPTY, ...product, tag: product.tag || '' } : { ...EMPTY, category: categories[0] ?? '' })
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [preparing, setPreparing] = useState(false) // photo still being shrunk
  useLockScroll(true, onClose)

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const cls = (k) => `${box} ${errors[k] ? 'border-red-300' : 'border-sage'}`

  const submit = async (e) => {
    e.preventDefault()
    if (!product && !file) return setErrors({ image: 'Add a product photo' })
    const form = new FormData()
    for (const k of Object.keys(EMPTY)) form.append(k, String(values[k]))
    if (file) form.append('image', file)
    setBusy(true)
    try {
      await onSave(form, product?.id)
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
        aria-label={product ? 'Edit product' : 'Add product'}
      >
        <div className="flex items-center justify-between border-b border-lime-light px-5 py-4 sm:px-7">
          <h2 className="font-display text-xl font-bold text-forest-dark">{product ? 'Edit product' : 'Add product'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-xl text-ink/60 hover:bg-paper"><X size={20} /></button>
        </div>

        <div data-lenis-prevent className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
          <ImagePicker current={product?.image} file={file} onFile={setFile} onBusy={setPreparing} error={errors.image} />
          <Field label="Product name" error={errors.name}><input required maxLength={80} value={values.name} onChange={set('name')} className={cls('name')} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-sm font-medium text-ink/80">Category</span>
              <CategorySelect className="mt-1.5" value={values.category} options={categories} invalid={!!errors.category} onChange={(c) => setValues((v) => ({ ...v, category: c }))} />
              {errors.category && <span className="mt-1 block text-xs text-red-600">{errors.category}</span>}
            </div>
            <Field label="Unit" error={errors.unit}><input required maxLength={40} placeholder="1 kg" value={values.unit} onChange={set('unit')} className={cls('unit')} /></Field>
            <Field label="Price (AED)" error={errors.price}><input required type="number" min="0.05" max="100000" step="0.01" inputMode="decimal" value={values.price} onChange={set('price')} className={cls('price')} /></Field>
            <Field label="MRP (AED)" error={errors.mrp}><input required type="number" min="0.05" max="100000" step="0.01" inputMode="decimal" value={values.mrp} onChange={set('mrp')} className={cls('mrp')} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock (units)" error={errors.stock}><input required type="number" min="0" max="100000" step="1" inputMode="numeric" value={values.stock} onChange={set('stock')} className={cls('stock')} /></Field>
            <Field label="Tag (optional)" error={errors.tag}><input maxLength={20} placeholder="Fresh, Best seller…" value={values.tag} onChange={set('tag')} className={cls('tag')} /></Field>
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-xl bg-paper px-4 py-3">
            <span><span className="block text-sm font-medium text-ink/80">Featured product</span><span className="text-xs text-ink/50">Highlight it in the shop</span></span>
            <input type="checkbox" checked={values.featured} onChange={set('featured')} className="peer sr-only" />
            <span className="relative h-6 w-11 rounded-full bg-sage transition peer-checked:bg-forest after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
          </label>
          {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>}
        </div>

        <div className="flex gap-3 border-t border-lime-light px-5 py-4 sm:px-7">
          <button type="button" onClick={onClose} className="btn flex-1 justify-center rounded-xl border border-sage px-4 text-ink/70 hover:bg-paper">Cancel</button>
          <button disabled={busy || preparing} className="btn flex-1 justify-center whitespace-nowrap rounded-xl bg-forest-dark px-4 font-semibold text-white hover:bg-forest disabled:opacity-60">
            {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />} {product ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </motion.form>
    </div>
  )
}
