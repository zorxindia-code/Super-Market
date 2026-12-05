'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence } from 'motion/react'
import { LoaderCircle, Plus, Search, Tags } from 'lucide-react'
import AdminShell from '../../admin/AdminShell.jsx'
import StatCards from '../../admin/StatCards.jsx'
import ProductList from '../../admin/ProductList.jsx'
import CategorySelect from '../../admin/CategorySelect.jsx'
import CategoryManager from '../../admin/CategoryManager.jsx'
import ProductForm from '../../admin/ProductForm.jsx'
import ConfirmDelete from '../../admin/ConfirmDelete.jsx'
import { Toast, useToast } from '../../admin/Toast.jsx'
import { useAdminProducts } from '../../admin/useAdminProducts.js'
import { useProductSearch } from '../../hooks/useProductSearch.js'
import { onProductsChanged } from '../../lib/liveEvents.js'

const control = 'rounded-xl border border-sage bg-white py-2.5 text-base outline-none focus:border-forest focus:ring-4 focus:ring-forest/10'
// The two header buttons share a phone's width, so they stay narrow and may shrink
const headBtn =
  'inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 sm:flex-none sm:px-5 sm:text-base'

/**
 * Stats come from the server page; the product list is a backend search (debounced, abortable).
 * Both refresh by themselves when the database changes, from this admin or anywhere else.
 */
export default function AdminProducts({ admin, stats, categories }) {
  const router = useRouter()
  const { save, remove } = useAdminProducts()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [editing, setEditing] = useState(null) // null = closed, {} = new, product = edit
  const [deleting, setDeleting] = useState(null)
  const [managing, setManaging] = useState(false)
  const [toast, showToast] = useToast()
  const { items: list, total, loading, searching, newSearch, error, loadMore, reload } = useProductSearch({ query, category, sort: 'new', pageSize: 24 })

  // Database changed → re-render the server part (stats) too
  useEffect(() => onProductsChanged((v) => v > stats.version && router.refresh()), [router, stats.version])

  const onSave = async (form, id) => {
    const p = await save(form, id)
    setEditing(null)
    reload()
    showToast(id ? `“${p.name}” updated` : `“${p.name}” added`)
  }
  const onDelete = async () => {
    try {
      await remove(deleting.id)
      showToast(`“${deleting.name}” deleted`)
      reload()
      setDeleting(null)
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  return (
    <AdminShell email={admin.email} fill>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm text-ink/55">Welcome back, {admin.email.split('@')[0]}</p>
          <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Products</h1>
        </div>
        {/* Not .btn: its px-6 is too wide for both buttons side by side on a phone */}
        <div className="flex shrink-0 gap-2">
          <button onClick={() => setManaging(true)} className={`${headBtn} border border-forest/30 bg-white text-forest hover:bg-lime-light`}>
            <Tags size={18} className="shrink-0" /> Categories
          </button>
          <button onClick={() => setEditing({})} className={`${headBtn} bg-forest-dark text-white hover:bg-forest`}>
            <Plus size={18} className="shrink-0" /> Add product
          </button>
        </div>
      </div>

      <div className="mt-6"><StatCards stats={stats} /></div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          {searching ? <LoaderCircle size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 animate-spin text-forest" aria-label="Searching" /> : <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" aria-label="Search products" className={`${control} w-full pl-10 pr-4`} />
        </label>
        <CategorySelect label="Filter by category" value={category} options={['All', ...categories]} onChange={setCategory} className="sm:w-56" />
      </div>

      <ProductList list={list} total={total} loading={loading} newSearch={newSearch} error={error} reload={reload} loadMore={loadMore} onEdit={setEditing} onDelete={setDeleting} />

      <AnimatePresence>
        {editing && <ProductForm key="form" product={editing.id ? editing : null} categories={categories} onSave={onSave} onClose={() => setEditing(null)} />}
        {deleting && <ConfirmDelete key="del" product={deleting} onConfirm={onDelete} onClose={() => setDeleting(null)} />}
        {managing && <CategoryManager key="cats" onClose={() => setManaging(false)} onToast={showToast} />}
      </AnimatePresence>
      <Toast toast={toast} />
    </AdminShell>
  )
}
