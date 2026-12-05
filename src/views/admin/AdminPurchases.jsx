'use client'

import AdminShell from '../../admin/AdminShell.jsx'
import PurchaseForm from '../../admin/trade/PurchaseForm.jsx'
import PurchaseList from '../../admin/trade/PurchaseList.jsx'
import { usePagedList } from '../../admin/trade/usePagedList.js'
import { Toast, useToast } from '../../admin/Toast.jsx'
import { fetchPurchases } from '../../server/actions/trade.js'

/** Stock bought from suppliers: record a delivery, see the ones before. */
export default function AdminPurchases({ admin, products, initial }) {
  const list = usePagedList(initial, fetchPurchases)
  const [toast, showToast] = useToast()

  return (
    <AdminShell email={admin.email}>
      <div>
        <p className="text-sm text-ink/55">Stock bought from suppliers, at cost price</p>
        <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Purchases</h1>
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,30rem)_1fr]">
        <PurchaseForm
          products={products}
          onSaved={(p) => {
            list.prepend(p)
            showToast(`Purchase #${p.id} saved: ${p.items.reduce((n, i) => n + i.qty, 0)} units added to stock`)
          }}
          onError={(msg) => showToast(msg, 'error')}
        />
        <PurchaseList list={list} />
      </div>
      <Toast toast={toast} />
    </AdminShell>
  )
}
