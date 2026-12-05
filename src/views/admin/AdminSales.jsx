'use client'

import AdminShell from '../../admin/AdminShell.jsx'
import CounterSaleForm from '../../admin/trade/CounterSaleForm.jsx'
import SalesList from '../../admin/trade/SalesList.jsx'
import { usePagedList } from '../../admin/trade/usePagedList.js'
import { Toast, useToast } from '../../admin/Toast.jsx'
import { fetchSales } from '../../server/actions/trade.js'
import { formatPrice } from '../../data/products.js'

/** The till for walk-in sales, next to every sale so far (delivered orders and counter sales). */
export default function AdminSales({ admin, products, initial }) {
  const list = usePagedList(initial, fetchSales)
  const [toast, showToast] = useToast()

  return (
    <AdminShell email={admin.email}>
      <div>
        <p className="text-sm text-ink/55">Money taken: delivered orders and the till (UAE time)</p>
        <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Sales</h1>
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,26rem)_1fr]">
        <CounterSaleForm
          products={products}
          onSaved={(sale) => {
            list.prepend(sale)
            showToast(`Sale #${sale.id} saved · ${formatPrice(sale.total)}`)
          }}
          onError={(msg) => showToast(msg, 'error')}
        />
        <SalesList list={list} />
      </div>
      <Toast toast={toast} />
    </AdminShell>
  )
}
