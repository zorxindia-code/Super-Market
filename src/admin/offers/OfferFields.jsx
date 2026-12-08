import CategorySelect from '../CategorySelect.jsx'

export const box = 'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10'

export function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

const TARGETS = [
  { value: 'store', label: 'Whole store' },
  { value: 'category', label: 'Category' },
  { value: 'product', label: 'Product' },
]

/** What the offer covers: three tabs, then the category or product picker the choice needs. */
export function TargetPicker({ values, setValues, categories, products, errors, cls }) {
  const pick = (k) => (v) => setValues((s) => ({ ...s, [k]: v }))
  return (
    <div>
      <span className="text-sm font-medium text-ink/80">Applies to</span>
      <div role="radiogroup" aria-label="Applies to" className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-paper p-1">
        {TARGETS.map((t) => (
          <button key={t.value} type="button" role="radio" aria-checked={values.target === t.value} onClick={() => pick('target')(t.value)}
            className={`rounded-lg px-2 py-2 text-sm font-medium transition ${values.target === t.value ? 'bg-white text-forest-dark shadow' : 'text-ink/60 hover:text-ink'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {values.target === 'category' && (
        <div className="mt-3">
          <CategorySelect value={values.category} options={categories} invalid={!!errors.category} onChange={pick('category')} />
          {errors.category && <span className="mt-1 block text-xs text-red-600">{errors.category}</span>}
        </div>
      )}
      {values.target === 'product' && (
        <div className="mt-3">
          {/* Fixed-height list with a scrollbar, unlike a native <select>, and a search box on top */}
          <CategorySelect
            searchable
            label="Product"
            placeholder="Pick a product…"
            value={values.productId}
            options={products.map((p) => ({ value: p.id, label: `${p.name} · ${p.unit}` }))}
            invalid={!!errors.productId}
            onChange={pick('productId')}
          />
          {errors.productId && <span className="mt-1 block text-xs text-red-600">{errors.productId}</span>}
        </div>
      )}
    </div>
  )
}

/** On / off switch styled like the product form's "Featured" one. */
export function ActiveToggle({ checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl bg-paper px-4 py-3">
      <span><span className="block text-sm font-medium text-ink/80">Active</span><span className="text-xs text-ink/50">Turn off to pause it without deleting</span></span>
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-sage transition peer-checked:bg-forest after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
    </label>
  )
}
