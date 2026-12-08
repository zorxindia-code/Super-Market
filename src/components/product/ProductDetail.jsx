import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Leaf, Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../../context/CartContext.jsx'
import { useLockScroll } from '../../hooks/useLockScroll.js'
import { formatPrice } from '../../data/products.js'
import { img } from '../../data/images.js'
import { aboutProduct } from '../../data/productInfo.js'
import { flyToCart } from '../../lib/flyToCart.js'
import MoreLikeThis from './MoreLikeThis.jsx'

/** The popup's content for one product: green curved top, big round photo, price + quantity, more, description. */
function Detail({ product: p, related, onPick, onClose }) {
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const photo = useRef(null)
  const soldOut = p.stock === 0
  const max = Math.max(1, Math.min(p.stock ?? 99, 99))

  const onAdd = () => {
    flyToCart(photo.current, () => {
      for (let i = 0; i < qty; i++) add(p)
    })
    onClose()
  }

  return (
    <>
      <div data-lenis-prevent className="flex-1 overflow-y-auto">
        <header className="relative rounded-b-[50%_3.5rem] bg-forest px-6 pb-28 pt-12 text-center text-white">
          <Leaf aria-hidden size={26} className="absolute left-5 top-24 -rotate-45 fill-current text-citrus/80" />
          <Leaf aria-hidden size={18} className="absolute right-8 top-20 rotate-12 fill-current text-white/40" />
          <h2 className="font-display text-3xl font-bold leading-tight">{p.name}</h2>
          <p className="mt-1 text-sm text-white/70">{p.unit} · {p.category}</p>
          {p.tag && <span className="absolute right-14 top-4 rounded-full bg-citrus px-3 py-1 text-xs font-semibold text-forest-dark">{p.tag}</span>}
        </header>

        <div className="relative -mt-24 flex justify-center">
          <img ref={photo} src={img(p.image, 520, 520)} alt={p.name} className="size-52 rounded-full border-[6px] border-white object-cover shadow-[0_24px_40px_-18px_rgb(30_60_30/0.55)] sm:size-56" />
          <Leaf aria-hidden size={34} className="absolute bottom-2 right-8 rotate-[150deg] fill-current text-lime" />
        </div>

        <div className="mt-6 flex items-center justify-between px-6">
          <p className="leading-tight">
            <span className="font-display text-2xl font-bold text-forest-dark">{formatPrice(p.price)}</span>
            {/* During an offer: the normal price crossed out, and the offer's percent */}
            {p.offer ? (
              <>
                <span className="ml-2 text-sm text-ink/40 line-through">{formatPrice(p.was)}</span>
                <span className="ml-2 rounded-full bg-lime px-2 py-0.5 text-xs font-bold text-white">{p.offer}% off</span>
              </>
            ) : (
              p.mrp > p.price && <span className="ml-2 text-sm text-ink/40 line-through">{formatPrice(p.mrp)}</span>
            )}
          </p>
          <div className="flex items-center gap-1 rounded-full bg-paper p-1 text-forest-dark ring-1 ring-sage">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="One less" className="grid size-8 place-items-center rounded-full transition hover:bg-white disabled:opacity-35"><Minus size={15} /></button>
            <span className="w-6 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} aria-label="One more" className="grid size-8 place-items-center rounded-full transition hover:bg-white disabled:opacity-35"><Plus size={15} /></button>
          </div>
        </div>

        <MoreLikeThis items={related} category={p.category} onPick={onPick} />

        <section className="px-6 pb-6 pt-5">
          <h3 className="font-display text-lg font-bold text-forest-dark">Description</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">{aboutProduct(p)}</p>
        </section>
      </div>

      <footer className="border-t border-lime-light bg-white px-6 py-4">
        <button onClick={onAdd} disabled={soldOut} className="btn w-full justify-center rounded-full bg-forest-dark font-semibold text-white shadow-lg shadow-forest/20 hover:bg-forest disabled:bg-ink/20 disabled:shadow-none">
          <ShoppingBag size={17} /> {soldOut ? 'Sold out' : `Add to cart · ${formatPrice(p.price * qty)}`}
        </button>
      </footer>
    </>
  )
}

/**
 * Product popup, opened by clicking a product card: a bottom sheet on phones, a card in the middle
 * on bigger screens. `related` are other products to offer under "More …" (clicking one shows it).
 */
export default function ProductDetail({ product, related = [], onPick, onClose }) {
  useLockScroll(Boolean(product), onClose)

  return (
    <AnimatePresence>
      {product && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/45 backdrop-blur-sm sm:items-center sm:p-4">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="relative flex max-h-[94svh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:max-h-[90svh] sm:max-w-md sm:rounded-[2rem]"
          >
            <button onClick={onClose} aria-label="Close" className="absolute left-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white/30"><X size={19} /></button>
            {/* Keyed, so the quantity starts at 1 again when another product is shown */}
            <Detail key={product.id} product={product} related={related} onPick={onPick} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
