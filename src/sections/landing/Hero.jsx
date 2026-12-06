import { useMemo, useRef } from 'react'
import { motion } from 'motion/react'
import { getLenis } from '../../hooks/useLenis.js'
import { makeSlides } from './hero/slides.js'
import { toProgress, useHeroScroll } from './hero/useHeroScroll.js'
import { useCarryTarget } from './hero/useCarryTarget.js'
import { useShopAnchor } from './hero/useShopAnchor.js'
import Intro from './hero/Intro.jsx'
import FlyingLogo from './hero/FlyingLogo.jsx'
import Tint from './hero/Tint.jsx'
import Deck from './hero/Deck.jsx'
import HeroText from './hero/HeroText.jsx'
import ShopPicks from './hero/ShopPicks.jsx'

/**
 * One pinned scroll stage:
 * big FRESH & BEST (no navbar) → logo flies into the navbar → products swap (colour + text change)
 * → the last product shrinks into the Shop row, and 3 more products + View More appear around it.
 * `products` come from the database (see src/server/homeProducts.js).
 */
export default function Hero({ products = [] }) {
  const slides = useMemo(() => makeSlides(products), [products])
  const ref = useRef(null)
  const stageRef = useRef(null)
  const deckRef = useRef(null)
  const slotRef = useRef(null)
  const textRef = useRef(null)
  const shopRef = useRef(null)
  useShopAnchor(ref, shopRef)
  const target = useCarryTarget(stageRef, deckRef, slotRef, textRef)
  const s = useHeroScroll(ref, slides.length, target)

  // Bars / arrows: scroll to the part of the hero where product i is in front
  const goTo = (i) => {
    const el = ref.current
    if (!el || i < 0 || i >= slides.length) return
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * toProgress(i)
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(top, { duration: 1.6, force: true })
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  return (
    <section id="home" ref={ref} className="relative h-[620vh] bg-paper pt-20">
      {/* Target of the "Shop" links: scrolling here shows the finished Shop row */}
      <div id="shop" ref={shopRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-px" />
      {/* Full height even when the phone's address bar hides (lvh); content keeps to the always-visible part (svh) */}
      <div ref={stageRef} className="sticky top-16 h-[calc(100lvh-4rem)] min-h-[480px] overflow-hidden lg:min-h-[560px]">
        {/* Product colour: page tint + wave, faded out again for the Shop row */}
        <motion.div style={{ opacity: s.tintOpacity }} className="absolute inset-0 will-change-[opacity]">
          <Tint slides={slides} position={s.position} />
        </motion.div>

        <HeroText slides={slides} index={s.index} position={s.position} goTo={goTo} opacity={s.textOpacity} y={s.textY} textRef={textRef} />

        <ShopPicks p={s.p} appear={s.shopIn} slotRef={slotRef} products={products} />

        {/* Products: right of the text, then shrunk into the empty slot of the Shop row */}
        {/* Moved with transforms only (no left/top), so the page never re-lays out while scrolling. */}
        {/* No pointer events: its unscaled box stays big and would cover View More on phones/tablets */}
        <motion.div style={{ x: s.deckLeft, y: s.deckTop, opacity: s.deckOpacity }} className="pointer-events-none absolute left-0 top-0 z-30 will-change-transform">
          <motion.div
            ref={deckRef}
            style={{ scale: s.deckScale, x: '-50%', y: '-50%' }}
            className="aspect-[4/5] h-[30svh] will-change-transform sm:h-[34svh] lg:h-[56svh] lg:max-h-[560px]"
          >
            <Deck slides={slides} index={s.index} position={s.position} behind={s.behind} />
          </motion.div>
        </motion.div>

        <FlyingLogo
          flight={s.flight}
          className="absolute left-1/2 top-[42%] w-[82%] max-w-3xl -translate-x-1/2 -translate-y-1/2"
        />
        <Intro opacity={s.hintOpacity} />
      </div>
    </section>
  )
}
