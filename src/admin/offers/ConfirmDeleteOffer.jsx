import ConfirmDialog from '../ConfirmDialog.jsx'

/** "Delete this offer?" dialog. Deleting can't be undone, so it always asks first. */
export default function ConfirmDeleteOffer({ offer, onConfirm, onClose }) {
  return (
    <ConfirmDialog
      id="del-offer-title"
      title={`Delete “${offer.title}”?`}
      text={`The ${offer.discount}% offer will be removed. This can’t be undone.`}
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
