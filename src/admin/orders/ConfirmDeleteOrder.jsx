import ConfirmDialog from '../ConfirmDialog.jsx'

/** "Delete this cancelled order?" dialog. Deleting can't be undone, so it always asks first. */
export default function ConfirmDeleteOrder({ order, onConfirm, onClose }) {
  return (
    <ConfirmDialog
      id="del-order-title"
      title={`Delete order #${order.id}?`}
      text={`${order.customer}’s cancelled order will be removed from the list for good. This can’t be undone.`}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
