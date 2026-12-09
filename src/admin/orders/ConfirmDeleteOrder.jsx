import { useState } from 'react'
import ConfirmDialog from '../ConfirmDialog.jsx'
import { formatPrice } from '../../data/products.js'

/** What deleting does to this order, in one line. The customer always keeps it in their My Orders. */
function consequence(o) {
  if (o.status === 'DELIVERED' || o.status === 'CANCELLED') return `${o.customer}’s ${o.status === 'DELIVERED' ? 'delivered' : 'cancelled'} order leaves this list. They still see it in My Orders.`
  return `${o.customer}’s order is still open: it will be cancelled, its items go back into stock, and it leaves this list. They see it as cancelled.`
}

/**
 * "Delete order #…?" dialog: removes it from the admin's list only. Can't be undone, so it asks first. A delivered order
 * already became a sale: that stays in the sales reports unless the box is ticked.
 * onConfirm(withSale).
 */
export default function ConfirmDeleteOrder({ order, onConfirm, onClose }) {
  const [withSale, setWithSale] = useState(false)
  return (
    <ConfirmDialog
      id="del-order-title"
      title={`Delete order #${order.id}?`}
      text={`${consequence(order)} This can’t be undone.`}
      onConfirm={() => onConfirm(withSale)}
      onClose={onClose}
    >
      {order.status === 'DELIVERED' && (
        <label className="mx-auto mt-4 flex max-w-xs cursor-pointer items-start gap-2.5 rounded-xl bg-paper px-3.5 py-3 text-left text-sm text-ink/70">
          <input type="checkbox" checked={withSale} onChange={(e) => setWithSale(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-red-600" />
          <span>Also remove its sale of {formatPrice(order.total)} from the sales reports <span className="text-ink/45">(e.g. a test order)</span></span>
        </label>
      )}
    </ConfirmDialog>
  )
}
