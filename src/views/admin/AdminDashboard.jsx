'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence } from 'motion/react'
import { LoaderCircle, PackageOpen, Plus, Search } from 'lucide-react'
import AdminShell from '../../admin/AdminShell.jsx'
import StatCards from '../../admin/StatCards.jsx'
import ProductRows from '../../admin/ProductRows.jsx'
import RowsSkeleton from '../../admin/RowsSkeleton.jsx'
import ProductForm from '../../admin/ProductForm.jsx'
import ConfirmDelete from '../../admin/ConfirmDelete.jsx'
import { Toast, useToast } from '../../admin/Toast.jsx'
import { useAdminProducts } from '../../admin/useAdminProducts.js'
import { CATEGORIES } from '../../data/products.js'
import { useProductSearch } from '../../hooks/useProductSearch.js'
import { onProductsChanged } from '../../lib/liveEvents.js'

const control = 'rounded-xl border border-sage bg-white py-2.5 text-base outline-none focus:border-forest focus:ring-4 focus:ring-forest/10'

/**
 * Stats come from the server page; the product list is a backend search (debounced, abortable).
 * Both refresh by themselves when the database changes, from this admin or anywhere else.
 */
export default function AdminDashboard({ admin, stats }) {
  const router = useRouter()
  const { save, remove } = useAdminProducts()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [editing, setEditing] = useState(null) // null = closed, {} = new, product = edit
  const [deleting, setDeleting] = useState(null)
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
    <AdminShell email={admin.email}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink/55">Welcome back, {admin.email.split('@')[0]}</p>
          <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Products</h1>
        </div>
        <button onClick={() => setEditing({})} className="btn justify-center rounded-xl bg-forest-dark font-semibold text-white hover:bg-forest">
          <Plus size={18} /> Add product
        </button>
      </div>

      <div className="mt-6"><StatCards stats={stats} /></div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          {searching ? <LoaderCircle size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 animate-spin text-forest" aria-label="Searching" /> : <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />}
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" aria-label="Search products" className={`${control} w-full pl-10 pr-4`} />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className={`${control} px-3.5 sm:w-56`}>
          <option>All</option>
          {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="mt-5">
        {error ? (
          <div role="alert" className="rounded-2xl bg-red-50 p-6 text-center text-red-700">
            {error} <button onClick={reload} className="ml-2 font-semibold underline">Try again</button>
          </div>
        ) : newSearch || (loading && list.length === 0) ? (
          <RowsSkeleton count={Math.min(Math.max(list.length, 4), 8)} />
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-white py-16 text-ink/55"><PackageOpen size={36} /> No products found</div>
        ) : (
          <ProductRows products={list} onEdit={setEditing} onDelete={setDeleting} />
        )}
        {!error && total > list.length && (
          <button onClick={loadMore} disabled={loading} className="mx-auto mt-5 block rounded-xl border border-forest px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white disabled:opacity-60">
            {loading ? 'Loading…' : `Load more (${total - list.length} left)`}
          </button>
        )}
      </div>

      <AnimatePresence>
        {editing && <ProductForm key="form" product={editing.id ? editing : null} onSave={onSave} onClose={() => setEditing(null)} />}
        {deleting && <ConfirmDelete key="del" product={deleting} onConfirm={onDelete} onClose={() => setDeleting(null)} />}
      </AnimatePresence>
      <Toast toast={toast} />
    </AdminShell>
  )
}
