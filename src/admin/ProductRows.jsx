import { AnimatePresence, motion } from 'motion/react'
import { Pencil, Star, Trash2 } from 'lucide-react'
import { LOW_STOCK, discount, formatPrice } from '../data/products.js'
import { img } from '../data/images.js'

const iconBtn = 'grid size-9 place-items-center rounded-lg transition'

function Actions({ p, onEdit, onDelete }) {
  return (
    <div className="flex shrink-0 gap-1.5">
      <button onClick={() => onEdit(p)} aria-label={`Edit ${p.name}`} className={`${iconBtn} bg-lime-light text-forest hover:bg-forest hover:text-white`}><Pencil size={16} /></button>
      <button onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`} className={`${iconBtn} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}><Trash2 size={16} /></button>
    </div>
  )
}

const Price = ({ p }) => (
  <span className="whitespace-nowrap">
    <span className="font-semibold text-forest-dark">{formatPrice(p.price)}</span>
    {discount(p) > 0 && <span className="ml-1.5 text-xs text-ink/40 line-through">{formatPrice(p.mrp)}</span>}
  </span>
)

/** Units left, amber when running low and red when sold out. */
const Stock = ({ p }) => (
  <span className={`whitespace-nowrap text-xs font-semibold ${p.stock === 0 ? 'text-red-600' : p.stock <= LOW_STOCK ? 'text-amber-700' : 'text-ink/60'}`}>
    {p.stock === 0 ? 'Sold out' : `${p.stock} in stock`}
  </span>
)

const anim = { layout: true, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, x: -20 } }

/** Products as a table on desktop, and as cards on phones / tablets. */
export default function ProductRows({ products, onEdit, onDelete }) {
  return (
    <>
      {/* overflow-clip (not hidden), so the sticky header sticks to the scrolling list around it */}
      <div className="hidden overflow-clip rounded-2xl bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-lime-light text-xs uppercase tracking-wider text-ink/55">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Product</th>
              <th className="px-4 py-3.5 font-semibold">Category</th>
              <th className="px-4 py-3.5 font-semibold">Price</th>
              <th className="px-4 py-3.5 font-semibold">Stock</th>
              <th className="px-4 py-3.5 font-semibold">Tag</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lime-light">
            <AnimatePresence initial={false}>
              {products.map((p) => (
                <motion.tr key={p.id} {...anim} className="hover:bg-paper/70">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={img(p.image, 120, 120)} alt="" loading="lazy" className="size-12 shrink-0 rounded-xl object-cover" />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 font-semibold text-ink">{p.name} {p.featured && <Star size={13} className="fill-amber-400 text-amber-400" />}</span>
                        <span className="text-xs text-ink/50">{p.unit}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className="rounded-full bg-paper px-2.5 py-1 text-xs font-medium text-forest">{p.category}</span></td>
                  <td className="px-4 py-3"><Price p={p} /></td>
                  <td className="px-4 py-3"><Stock p={p} /></td>
                  <td className="px-4 py-3 text-ink/60">{p.tag || '—'}</td>
                  <td className="px-5 py-3"><div className="flex justify-end"><Actions p={p} onEdit={onEdit} onDelete={onDelete} /></div></td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
        <AnimatePresence initial={false}>
          {products.map((p) => (
            <motion.div key={p.id} {...anim} className="flex gap-3 rounded-2xl bg-white p-3 shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)]">
              <img src={img(p.image, 160, 160)} alt="" loading="lazy" className="size-20 shrink-0 rounded-xl object-cover" />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="flex items-center gap-1.5 truncate font-semibold text-ink">{p.name} {p.featured && <Star size={13} className="shrink-0 fill-amber-400 text-amber-400" />}</p>
                <p className="text-xs text-ink/50">{p.category} · {p.unit}</p>
                <Stock p={p} />
                {/* wraps: the price and the two buttons don't fit on one line on a narrow phone */}
                <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-1.5 pt-2">
                  <Price p={p} />
                  <Actions p={p} onEdit={onEdit} onDelete={onDelete} />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  )
}
