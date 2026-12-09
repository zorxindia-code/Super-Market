import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Ban, Check, Leaf, Plus } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { formatPrice } from '../data/products.js'
import { img } from '../data/images.js'
import { flyToCart } from '../lib/flyToCart.js'

/** Product card in the popup's look: green curved top with the name, round photo over the curve, price + add. */
export default function ProductCard({ product, onOpen }) {
  const { add } = useCart()
  const [added, setAdded] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const photo = useRef(null)
  const off = product.offer ?? 0 // an offer the admin is running on it today (see lib/offerPrice.js)
  // Crossed out only during an offer: the normal price (no MRP strike-through on other products)
  const was = off ? product.was : null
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
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white text-center sm:rounded-3xl shadow-[0_6px_24px_rgb(51_80_47/0.08)] transition-shadow hover:shadow-[0_18px_40px_rgb(51_80_47/0.16)]"
    >
      {/* Offer: the diagonal ribbon across the top-left corner, in citrus so it stands out on the green */}
      {off > 0 && (
        <span className="absolute -left-9 top-4 z-10 w-32 -rotate-45 bg-citrus py-1 text-center text-[10px] font-bold uppercase tracking-wider text-forest-dark shadow-md">
          {off}% off
        </span>
      )}
      {/* Green curved top with the name, like the product popup */}
      <header className="relative rounded-b-[50%_1.75rem] bg-forest px-3 pb-[34%] pt-3 text-white sm:px-4 sm:pt-4">
        <Leaf aria-hidden size={18} className="absolute left-2 top-[58%] -rotate-45 fill-current text-citrus/80 sm:left-3" />
        <Leaf aria-hidden size={13} className="absolute right-3 top-[55%] rotate-12 fill-current text-white/40" />
        <div className="flex min-h-5 items-start justify-between gap-1">
          <span />{/* keeps the tag on the right */}
          {product.tag && <span className="truncate rounded-full bg-citrus px-2 py-0.5 text-[10px] font-semibold text-forest-dark sm:text-[11px]">{product.tag}</span>}
        </div>
        {/* Room for a two-line name, with the name and unit centred in it, so the cards line up */}
        <div className="mt-1.5 flex min-h-14 flex-col justify-center sm:min-h-16 lg:min-h-[4.5rem]">
        <h3 className="line-clamp-2 font-display text-[15px] font-bold leading-tight sm:text-lg lg:text-xl">
          {/* The keyboard way to open the popup (the whole card opens it with a click) */}
          <button type="button" onClick={(e) => (e.stopPropagation(), onOpen?.(product))} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-citrus">
            {product.name}
          </button>
        </h3>
        <p className="mt-0.5 truncate text-[11px] text-white/70 sm:text-xs">{product.unit} · {product.category}</p>
        </div>
      </header>

      {/* Round photo over the curve */}
      <div className="relative mx-auto -mt-[30%] aspect-square w-[64%]">
        {/* Shimmer until the photo is in (e.g. after "Load more"), then the photo fades in */}
        {!loaded && <span className="shimmer absolute inset-0 rounded-full border-4 border-white" />}
        <img
          ref={photo}
          src={img(product.image, 400, 400)}
          alt={product.name}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          className={`relative size-full rounded-full border-4 border-white object-cover shadow-[0_14px_24px_-12px_rgb(30_60_30/0.55)] transition duration-700 group-hover:rotate-6 group-hover:scale-105 ${loaded ? (soldOut ? 'opacity-60 grayscale' : 'opacity-100') : 'opacity-0'}`}
        />
        {soldOut && (
          <span className="absolute inset-x-0 top-1/2 z-10 mx-auto w-fit -translate-y-1/2 -rotate-6 rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-md sm:text-xs">
            Out of stock
          </span>
        )}
        <Leaf aria-hidden size={20} className="absolute -bottom-1 -right-3 rotate-[150deg] fill-current text-lime" />
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
        <p className="text-left leading-tight">
          <span className="block font-display text-lg font-bold text-forest-dark sm:text-xl lg:text-2xl">{formatPrice(product.price)}</span>
          {was && <span className="text-xs text-zinc-400 line-through sm:text-sm">{formatPrice(was)}</span>}
        </p>
        {soldOut ? (
          <span role="img" aria-label="Out of stock" title="Out of stock" className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-ink/35 sm:size-11"><Ban size={18} /></span>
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
