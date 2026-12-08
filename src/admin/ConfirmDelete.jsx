import { Trash2 } from 'lucide-react'
import ConfirmDialog from './ConfirmDialog.jsx'
import { img } from '../data/images.js'

/** "Delete this product?" dialog. Deleting can't be undone, so it always asks first. */
export default function ConfirmDelete({ product, onConfirm, onClose }) {
  return (
    <ConfirmDialog
      id="del-title"
      title={`Delete “${product.name}”?`}
      text="It will be removed from the shop along with its photo. This can’t be undone."
      media={
        <div className="relative mx-auto size-20 shrink-0">
          <img src={img(product.image, 160, 160)} alt="" className="size-full rounded-2xl object-cover" />
          <span className="absolute -bottom-2 -right-2 grid size-9 place-items-center rounded-full bg-red-600 text-white ring-4 ring-white"><Trash2 size={16} /></span>
        </div>
      }
      onConfirm={onConfirm}
      onClose={onClose}
    />
  )
}
