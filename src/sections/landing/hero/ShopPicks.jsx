import { memo } from 'react'
import { motion, useTransform } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { formatPrice } from '../../../data/products.js'
import { img } from '../../../data/images.js'
import { navigate } from '../../../lib/nav.js'
import { showCategory } from '../../../lib/shopFilter.js'
import { P } from './useHeroScroll.js'
import { PICK_IDS } from './heroIds.js'
import { pick } from './slides.js'

// Row order; null is the gap the hero's last product fills. It sits right under where that
// product is in the hero (3rd on desktop, bottom-left on phones), so the product just slides down.
const ROW_IDS = [PICK_IDS[0], PICK_IDS[1], null, PICK_IDS[2]]

// Fades in with the scroll, and can't be clicked while still invisible. It is made visible (still
// transparent) at P.preload, while the screen is still, so its photo is drawn before it fades in
function useAppear(range, progress) {
  const opacity = useTransform(progress, range, [0, 1])
  const y = useTransform(opacity, [0, 1], [40, 0])
  const visibility = useTransform(progress, (v) => (v < P.preload ? 'hidden' : 'visible'))
  const pointerEvents = useTransform(opacity, (o) => (o < 0.02 ? 'none' : 'auto'))
  return { opacity, y, visibility, pointerEvents }
}

/** Same look as the hero cards once they're shrunk into the row. */
function PickCard({ product: p, order, progress }) {
  const start = P.picksStart + order * P.pickGap
  const style = useAppear([start, start + 0.04], progress)
  return (
    <motion.button
      style={style}
      onClick={() => showCategory(p.category)}
      aria-label={`${p.name}, ${formatPrice(p.price)}`}
      className="group pointer-events-auto relative aspect-[4/5] will-change-[transform,opacity] overflow-hidden rounded-[1.3rem] border-[3px] lg:rounded-[1.7rem] border-white bg-white text-left shadow-[0_24px_50px_-25px_rgb(30_60_30/0.55)]"
    >
      <img src={img(p.image, 480, 600)} alt="" decoding="async" draggable={false} className="size-full object-cover transition duration-700 group-hover:scale-105" />
      {p.tag && <span className="absolute left-3 top-3 rounded-full bg-citrus px-2 py-0.5 text-[10px] font-semibold text-forest-dark lg:text-xs">{p.tag}</span>}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 pt-10 text-white">
        <span className="block font-display text-[15px] font-bold leading-tight sm:text-base lg:text-xl">{p.name}</span>
        <span className="mt-0.5 block text-xs text-white/80 lg:text-sm">
          {formatPrice(p.price)} <span className="text-white/60">/ {p.unit}</span>
        </span>
      </span>
    </motion.button>
  )
}

/** Shop row the hero's last product drops into: heading, 3 more products, and View More. */
function ShopPicks({ p, appear, slotRef, products }) {
  const headingY = useTransform(appear, [0, 1], [30, 0])
  const more = useAppear(P.more, p)
  let order = 0

  return (
    <div className="pointer-events-none absolute inset-0 z-[25] flex flex-col items-center justify-center px-5 pb-[calc(100lvh-100svh)]">
      <motion.div style={{ opacity: appear, y: headingY }} className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime sm:text-sm">Shop</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-forest-dark sm:text-4xl lg:text-5xl">Fresh picks for this week</h2>
      </motion.div>

      <div className="mt-6 grid w-full max-w-md grid-cols-2 gap-3 sm:mt-8 sm:max-w-xl sm:gap-4 lg:max-w-[min(92rem,calc((100svh-19rem)*3.2+4.5rem))] lg:grid-cols-4 lg:gap-6">
        {ROW_IDS.map((id) => {
          if (id === null) return <div key="slot" ref={slotRef} className="aspect-[4/5]" />
          const product = pick(products, id)
          return product && <PickCard key={id} product={product} order={order++} progress={p} />
        })}
      </div>

      <motion.button
        style={more}
        onClick={() => navigate('/products')}
        className="btn group pointer-events-auto mt-6 rounded-full bg-forest-dark px-7 font-semibold text-white shadow-lg shadow-forest/20 hover:bg-forest sm:mt-8"
      >
        View More <ArrowRight size={17} className="transition group-hover:translate-x-1" />
      </motion.button>
    </div>
  )
}

// Its inputs are motion values / refs / the products, which don't change, so it doesn't re-render
export default memo(ShopPicks)
