import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Plus } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { discount, formatPrice } from '../data/products.js'
import { img } from '../data/images.js'
import { flyToCart } from '../lib/flyToCart.js'

/** Tall cream card with a corner ribbon, like the reference design. */
export default function ProductCard({ product, onOpen }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const photo = useRef(null)
  const off = discount(product)
  const soldOut = product.stock === 0
  useEffect(() => {
    if (photo.current?.complete) setLoaded(true) // already cached: skip the shimmer
  }, [])

  // The photo flies into the navbar cart; the item is added (and the count bumps) as it lands
  const onAdd = (e) => {
    e.stopPropagation() // not also opening the product popup
    flyToCart(photo.current, () => add(product))
    setAdded(true)
    setTimeout(() => setAdded(false), 1300)
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onOpen?.(product)}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white p-3 text-center sm:rounded-3xl sm:p-4 shadow-[0_6px_24px_rgb(51_80_47/0.08)] transition-shadow hover:shadow-[0_18px_40px_rgb(51_80_47/0.16)]"
    >
      {off > 0 && (
        <span className="absolute -left-9 top-4 w-32 -rotate-45 bg-lime py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">
          {off}% off
        </span>
      )}
      {product.tag && (
        <span className="absolute right-3 top-3 rounded-full bg-paper px-2.5 py-1 text-[10px] font-bold text-forest">{product.tag}</span>
      )}

      <div className="relative mx-auto mt-3 aspect-square w-[85%] sm:mt-4 sm:w-4/5">
        <span className="absolute inset-0 scale-90 rounded-full bg-sage transition-transform duration-500 group-hover:scale-100" />
        {/* Shimmer until the photo is in (e.g. after "Load more"), then the photo fades in */}
        {!loaded && <span className="shimmer absolute inset-0 rounded-full" />}
        <img
          ref={photo}
          src={img(product.image, 400, 400)}
          alt={product.name}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`relative size-full rounded-full object-cover shadow-md transition duration-700 group-hover:rotate-6 group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </div>

      <p className="mt-3 truncate text-[10px] font-medium uppercase tracking-widest text-lime sm:mt-4 sm:text-[11px]">{product.category}</p>
      <h3 className="mt-1 font-display text-base font-medium leading-tight sm:text-lg lg:text-xl">
        {/* The keyboard way to open the popup (the whole card opens it with a click) */}
        <button type="button" onClick={(e) => (e.stopPropagation(), onOpen?.(product))} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-forest">
          {product.name}
        </button>
      </h3>
      <p className="text-xs text-zinc-500 sm:text-sm">{product.unit}</p>

      <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:pt-4">
        <p className="text-left leading-tight">
          <span className="block font-display text-lg font-bold text-tangerine sm:text-xl lg:text-2xl">{formatPrice(product.price)}</span>
          {product.mrp > product.price && <span className="text-xs text-zinc-400 line-through sm:text-sm">{formatPrice(product.mrp)}</span>}
        </p>
        {soldOut ? (
          <span className="shrink-0 rounded-full bg-paper px-3 py-2 text-xs font-semibold text-ink/50">Sold out</span>
        ) : (
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={onAdd}
          aria-label={`Add ${product.name} to cart`}
          className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full sm:size-11 text-white shadow-md transition-colors ${added ? 'bg-lime' : 'bg-forest hover:bg-tangerine'}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={added ? 'y' : 'n'} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, rotate: 90 }}>
              {added ? <Check size={18} /> : <Plus size={18} />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        )}
      </div>
    </motion.article>
  )
}
