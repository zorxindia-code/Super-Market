'use client'

import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { BadgePercent, Plus } from 'lucide-react'
import AdminShell from '../../admin/AdminShell.jsx'
import OfferRows from '../../admin/offers/OfferRows.jsx'
import OfferForm from '../../admin/offers/OfferForm.jsx'
import ConfirmDeleteOffer from '../../admin/offers/ConfirmDeleteOffer.jsx'
import { useAdminOffers } from '../../admin/offers/useAdminOffers.js'
import { Toast, useToast } from '../../admin/Toast.jsx'

/** Discounts the shop runs: on everything, one category or one product, for a set of days. */
export default function AdminOffers({ admin, initial, categories, products }) {
  const { save, remove } = useAdminOffers()
  const [offers, setOffers] = useState(initial)
  const [editing, setEditing] = useState(null) // null = closed, {} = new, offer = edit
  const [deleting, setDeleting] = useState(null)
  const [toast, showToast] = useToast()

  const onSave = async (form, id) => {
    setOffers(await save(form, id))
    setEditing(null)
    showToast(id ? `“${form.get('title')}” updated` : `“${form.get('title')}” added`)
  }
  const onDelete = async () => {
    try {
      setOffers(await remove(deleting.id))
      showToast(`“${deleting.title}” deleted`)
      setDeleting(null)
    } catch (e) {
      showToast(e.message, 'error')
    }
  }

  return (
    <AdminShell email={admin.email} fill>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm text-ink/55">Discounts on the whole store, a category or a product</p>
          <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Offers</h1>
        </div>
        <button onClick={() => setEditing({})} className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-forest-dark px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-forest hover:shadow-lg sm:text-base">
          <Plus size={18} /> Add offer
        </button>
      </div>

      <div data-lenis-prevent className="scroll-thin mt-6 rounded-2xl lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {offers.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-white py-16 text-center text-ink/55">
            <BadgePercent size={36} /> No offers yet
            <button onClick={() => setEditing({})} className="font-semibold text-forest underline">Add your first offer</button>
          </div>
        ) : (
          <OfferRows offers={offers} onEdit={setEditing} onDelete={setDeleting} />
        )}
      </div>

      <AnimatePresence>
        {editing && <OfferForm key="form" offer={editing.id ? editing : null} categories={categories} products={products} onSave={onSave} onClose={() => setEditing(null)} />}
        {deleting && <ConfirmDeleteOffer key="del" offer={deleting} onConfirm={onDelete} onClose={() => setDeleting(null)} />}
      </AnimatePresence>
      <Toast toast={toast} />
    </AdminShell>
  )
}
