'use client'

import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { LoaderCircle, ReceiptText, Search } from 'lucide-react'
import AdminShell from '../../admin/AdminShell.jsx'
import RowsSkeleton from '../../admin/RowsSkeleton.jsx'
import OrderRows from '../../admin/orders/OrderRows.jsx'
import OrderDetail from '../../admin/orders/OrderDetail.jsx'
import ConfirmDeleteOrder from '../../admin/orders/ConfirmDeleteOrder.jsx'
import { StatusTabs } from '../../admin/orders/StatusBadge.jsx'
import { useAdminOrders } from '../../admin/orders/useAdminOrders.js'
import { Toast, useToast } from '../../admin/Toast.jsx'
import { STATUS } from '../../data/orderStatus.js'

/** Every order, filterable by status and searchable; open one to see it and move its status along. */
export default function AdminOrders({ admin, initial }) {
  const o = useAdminOrders(initial)
  const [open, setOpen] = useState(null)
  const [deleting, setDeleting] = useState(null) // order waiting for "Delete?" to be confirmed
  const [toast, showToast] = useToast()

  const onStatus = async (id, status) => {
    const res = await o.setOrderStatus(id, status)
    if (res.order) {
      setOpen(res.order)
      showToast(`Order #${id} is now ${STATUS[status].label.toLowerCase()}${res.restocked ? ' (items back in stock)' : ''}${res.refunded ? ', card payment refunded' : ''}`)
      if (res.refundError) showToast(res.refundError, 'error')
    }
    return res
  }

  const onDelete = async (withSale) => {
    const { id } = deleting
    const res = await o.deleteOrder(id, withSale)
    setDeleting(null)
    if (res.deleted) {
      if (open?.id === id) setOpen(null)
      showToast(res.refundError || `Order #${id} deleted${res.refunded ? ', card payment refunded' : ''}`, res.refundError ? 'error' : undefined)
    } else showToast(res.error, 'error')
  }

  return (
    <AdminShell email={admin.email} fill>
      <div>
        <p className="text-sm text-ink/55">Cash on delivery orders, newest first (UAE time)</p>
        <h1 className="font-display text-2xl font-bold text-forest-dark sm:text-3xl">Orders</h1>
      </div>

      <div className="mt-6"><StatusTabs value={o.status} counts={o.counts} onChange={o.setStatus} /></div>

      <label className="relative mt-4 block">
        {o.searching ? <LoaderCircle size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 animate-spin text-forest" aria-label="Searching" /> : <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />}
        <input
          value={o.query}
          onChange={(e) => o.setQuery(e.target.value)}
          placeholder="Search by order number, customer or phone…"
          aria-label="Search orders"
          className="w-full rounded-xl border border-sage bg-white py-2.5 pl-10 pr-4 text-base outline-none focus:border-forest focus:ring-4 focus:ring-forest/10"
        />
      </label>

      {/* Desktop: this area scrolls by itself, the page around it stays put */}
      <div data-lenis-prevent className="scroll-thin mt-5 rounded-2xl lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
        {o.error ? (
          <div role="alert" className="rounded-2xl bg-red-50 p-6 text-center text-red-700">
            {o.error} <button onClick={o.reload} className="ml-2 font-semibold underline">Try again</button>
          </div>
        ) : o.loading && o.items.length === 0 ? (
          <RowsSkeleton count={6} />
        ) : o.items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-white py-16 text-center text-ink/55">
            <ReceiptText size={36} /> {o.query || o.status !== 'ALL' ? 'No orders match this filter' : 'No orders yet. They appear here when a customer checks out.'}
          </div>
        ) : (
          <OrderRows orders={o.items} onOpen={setOpen} onDelete={setDeleting} />
        )}
        {!o.error && o.total > o.items.length && (
          <button onClick={o.loadMore} disabled={o.loading} className="mx-auto my-5 block rounded-xl border border-forest px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white disabled:opacity-60">
            {o.loading ? 'Loading…' : `Load more (${o.total - o.items.length} left)`}
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && <OrderDetail key="order" order={open} onStatus={onStatus} onDelete={setDeleting} onClose={() => setOpen(null)} />}
        {deleting && <ConfirmDeleteOrder key="del" order={deleting} onConfirm={onDelete} onClose={() => setDeleting(null)} />}
      </AnimatePresence>
      <Toast toast={toast} />
    </AdminShell>
  )
}
