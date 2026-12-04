import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, LayoutGrid, ShoppingBag, X } from 'lucide-react'
import { PRODUCTS, discount, formatPrice } from '../../data/products.js'
import { img } from '../../data/images.js'
import { useCart } from '../../context/CartContext.jsx'
import { navigate } from '../../lib/nav.js'
import { getLenis } from '../../hooks/useLenis.js'

const ease = [0.22, 1, 0.36, 1]
const byId = (id) => PRODUCTS.find((p) => p.id === id)

// Three slides: the main product on the board, three products around it, and a card tint
const SLIDES = [
  { id: 3, garnish: [7, 10, 9], tint: '#eef4ea', text: 'Creamy Hass avocados ready for toast, salads and smoothies. Rich in good fats and full of flavour.' },
  { id: 1, garnish: [6, 2, 5], tint: '#f4efe6', text: 'Crisp, sweet Shimla apples picked at peak ripeness and checked by hand, perfect for snacking, baking and lunch boxes.' },
  { id: 16, garnish: [13, 14, 11], tint: '#f1f0e6', text: 'Slow-fermented sourdough baked every morning in-store, with a crackling crust and a soft, airy crumb.' },
].map((s) => ({ ...s, product: byId(s.id), garnish: s.garnish.map(byId) }))

// Positions of the three small products, as in the reference (left edge of the slab)
const SPOTS = [
  'left-[3%] top-[5%] w-[19%] sm:w-[21%] lg:left-[4%] lg:top-[6%] lg:w-[22%]',
  'left-[1%] top-[42%] w-[15%] sm:w-[16%] lg:left-[2%] lg:w-[17%]',
  'left-[7%] bottom-[5%] w-[14%] sm:left-[14%] sm:w-[15%] lg:bottom-[14%] lg:w-[16%]',
]

// The green card lifts up and away while the next one rises from below (reversed when scrolling up)
const card = {
  enter: (dir) => ({ y: dir > 0 ? '115%' : '-115%', rotate: dir > 0 ? 14 : -14 }),
  center: { y: '0%', rotate: 0, transition: { duration: 1.05, ease } },
  exit: (dir) => ({ y: dir > 0 ? '-115%' : '115%', rotate: dir > 0 ? -14 : 14, transition: { duration: 0.95, ease: [0.55, 0, 0.3, 1] } }),
}
// Meanwhile the products (board + garnish) tilt and slide out to the right; the next ones swing in from the left
const goods = {
  enter: (dir) => ({ x: dir > 0 ? '-130%' : '130%', rotate: dir > 0 ? -25 : 25 }),
  center: { x: '0%', rotate: 0, transition: { duration: 1.1, ease } },
  exit: (dir) => ({ x: dir > 0 ? '130%' : '-130%', rotate: dir > 0 ? 25 : -25, transition: { duration: 0.95, ease: [0.55, 0, 0.3, 1] } }),
}
const copy = {
  enter: (dir) => ({ y: dir > 0 ? 120 : -120, opacity: 0 }),
  center: { y: 0, opacity: 1, transition: { duration: 0.8, delay: 0.3, ease } },
  exit: (dir) => ({ y: dir > 0 ? -160 : 160, opacity: 0, transition: { duration: 0.6, ease: [0.55, 0, 0.3, 1] } }),
}

const pad = (n) => String(n).padStart(2, '0')

export default function Showcase() {
  const ref = useRef(null)
  const [[index, dir], setSlide] = useState([0, 1])
  const [menu, setMenu] = useState(false)
  const [added, setAdded] = useState(false)
  const { add } = useCart()

  // The section is three screens tall; scrolling through it switches the slides
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const bar = useTransform(scrollYProgress, [0, 1], [1 / SLIDES.length, 1])
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const i = Math.min(SLIDES.length - 1, Math.max(0, Math.floor(v * SLIDES.length)))
    setSlide((prev) => (i === prev[0] ? prev : [i, i > prev[0] ? 1 : -1]))
  })

  useEffect(() => setAdded(false), [index])

  // Arrows / list: scroll to the middle of that slide's part of the section
  const jumpTo = (i) => {
    const el = ref.current
    if (!el || i < 0 || i >= SLIDES.length) return
    const room = el.offsetHeight - window.innerHeight
    const top = el.getBoundingClientRect().top + window.scrollY + room * ((i + 0.5) / SLIDES.length)
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(top, { duration: 1.1, force: true })
    else window.scrollTo({ top, behavior: 'smooth' })
  }

  const slide = SLIDES[index]
  const p = slide.product
  const off = discount(p)

  return (
    <section id="shop" ref={ref} className="relative h-[300vh] bg-paper">
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
          <motion.div
            animate={{ backgroundColor: slide.tint }}
            transition={{ duration: 1, ease: 'easeInOut' }}
            className="relative h-full overflow-hidden"
          >
            {/* Faint diagonal light streaks, like the reference background */}
            <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0_120px,rgb(255_255_255/0.35)_120px_122px)]" />

            {/* Top bar */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-end gap-4 p-4 md:p-6">
              <p className="hidden text-sm font-medium tracking-wide text-ink/60 lg:block">Shop Fresh Today</p>
              <button
                onClick={() => setMenu(true)}
                aria-label="Show featured products"
                className="group grid size-11 place-items-center rounded-full bg-forest-dark text-white shadow-lg transition hover:scale-105 md:size-12"
              >
                <LayoutGrid size={18} className="transition-transform duration-500 group-hover:rotate-90" />
              </button>
            </div>

            {/* Green card: moves up */}
            <AnimatePresence initial={false} custom={dir}>
              <motion.div
                key={p.id}
                custom={dir}
                variants={card}
                initial="enter"
                animate="center"
                exit="exit"
                style={{ transformOrigin: '50% 50%' }}
                className="absolute inset-x-0 top-0 h-[52%] lg:inset-y-0 lg:right-auto lg:h-full lg:w-[58%]"
              >
                {/* Tilted rounded slab, like the reference: straight diagonal edge with a soft rounded corner */}
                <div className="absolute inset-0 overflow-hidden lg:overflow-visible">
                  <div className="absolute bottom-[4%] right-[6%] h-[200%] w-[200%] origin-bottom-right -rotate-[16deg] rounded-[3rem] bg-gradient-to-bl from-forest to-forest-dark shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] lg:right-[12%] lg:rounded-[4rem]" />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Products: move right */}
            <AnimatePresence initial={false} custom={dir}>
              <motion.div
                key={p.id}
                custom={dir}
                variants={goods}
                initial="enter"
                animate="center"
                exit="exit"
                style={{ transformOrigin: '50% 50%' }}
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[52%] lg:inset-y-0 lg:right-auto lg:h-full lg:w-[58%]"
              >

                {/* Wooden board with the product, spinning into place */}
                <motion.div
                  initial={{ rotate: dir > 0 ? -120 : 120 }}
                  animate={{ rotate: 0 }}
                  transition={{ duration: 1.3, ease }}
                  className="absolute left-[57%] top-1/2 aspect-square h-[70%] sm:left-1/2 sm:h-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_0deg,#c8935a,#9c6738,#d9a86c,#8f5c31,#c8935a)] p-[4%] shadow-[0_30px_50px_-15px_rgb(0_0_0/0.5)] lg:left-[68%] lg:h-auto lg:w-[60%]"
                >
                  <div className="size-full overflow-hidden rounded-full ring-4 ring-black/10">
                    <img src={img(p.image, 700, 700)} alt={p.name} loading="lazy" className="size-full object-cover" />
                  </div>
                </motion.div>

                {slide.garnish.map((g, i) => (
                  <motion.div
                    key={g.id}
                    initial={{ scale: 0.6, rotate: -40 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.4 + i * 0.1, type: 'spring', stiffness: 220, damping: 18 }}
                    className={`absolute aspect-square overflow-hidden rounded-full border-[3px] border-white/90 shadow-xl ${SPOTS[i]}`}
                  >
                    <img src={img(g.image, 240, 240)} alt="" loading="lazy" className="size-full object-cover" />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Text */}
            <div className="absolute inset-x-0 bottom-0 top-[52%] flex items-center px-5 pb-16 sm:px-8 lg:inset-y-0 lg:left-[61%] lg:right-0 lg:px-10 lg:pb-0 xl:px-14">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div key={p.id} custom={dir} variants={copy} initial="enter" animate="center" exit="exit" className="w-full max-w-md md:mx-auto md:max-w-xl md:text-center lg:mx-0 lg:max-w-md lg:text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime sm:text-sm">{p.category}</p>
                  <h3 className="mt-1 font-display text-[1.75rem] font-bold leading-tight tracking-tight text-forest-dark sm:mt-2 sm:text-4xl md:text-5xl lg:text-4xl xl:text-5xl">{p.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/65 sm:mt-3 sm:line-clamp-none md:text-lg lg:text-base">{slide.text}</p>
                  <div className="mt-3 flex items-baseline gap-2 sm:mt-4 md:justify-center lg:justify-start">
                    <span className="font-display text-2xl font-bold text-tangerine">{formatPrice(p.price)}</span>
                    {off > 0 && <span className="text-ink/40 line-through">{formatPrice(p.mrp)}</span>}
                    <span className="text-sm text-ink/55">/ {p.unit}</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3 md:justify-center lg:justify-start">
                    <button
                      onClick={() => {
                        add(p)
                        setAdded(true)
                      }}
                      className="btn rounded-md bg-forest-dark px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest sm:px-5 sm:text-base"
                    >
                      {added ? <Check size={17} /> : <ShoppingBag size={17} />} {added ? 'Added' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={() => navigate('/products')}
                      className="btn group rounded-md border-2 border-forest-dark px-4 py-2 text-sm font-semibold text-forest-dark hover:bg-forest-dark hover:text-white sm:px-5 sm:text-base"
                    >
                      View More <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Counter + progress (bottom left, over the slab) and arrows (bottom right) */}
            <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between p-4 md:p-6">
              <div className="flex items-center gap-3 rounded-full bg-white/80 px-4 py-1.5 backdrop-blur lg:bg-transparent lg:px-0 lg:text-white lg:backdrop-blur-none">
                <span className="relative inline-block h-7 w-7 overflow-hidden font-display text-xl font-bold tabular-nums">
                  <AnimatePresence initial={false} custom={dir}>
                    <motion.span
                      key={index}
                      custom={dir}
                      initial={{ y: dir > 0 ? 28 : -28 }}
                      animate={{ y: 0 }}
                      exit={{ y: dir > 0 ? -28 : 28 }}
                      transition={{ duration: 0.5, ease }}
                      className="absolute inset-0"
                    >
                      {pad(index + 1)}
                    </motion.span>
                  </AnimatePresence>
                </span>
                <span className="h-0.5 w-16 overflow-hidden rounded bg-current/25 sm:w-24">
                  <motion.span style={{ scaleX: bar }} className="block h-full w-full origin-left bg-current" />
                </span>
                <span className="text-sm opacity-60">{pad(SLIDES.length)}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => jumpTo(index - 1)} disabled={index === 0} aria-label="Previous product" className="grid size-10 place-items-center rounded-full border border-forest-dark/25 bg-white/70 text-forest-dark transition enabled:hover:bg-forest-dark enabled:hover:text-white disabled:opacity-40">
                  <ChevronLeft size={18} />
                </button>
                <button onClick={() => jumpTo(index + 1)} disabled={index === SLIDES.length - 1} aria-label="Next product" className="grid size-10 place-items-center rounded-full bg-forest-dark text-white transition enabled:hover:bg-forest disabled:opacity-40">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Side panel with the product list, as in the reference */}
            <AnimatePresence>
              {menu && (
                <>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} className="absolute inset-0 z-30 bg-ink/45" />
                  <motion.aside
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ duration: 0.6, ease }}
                    className="absolute inset-y-0 right-0 z-40 flex w-full max-w-xs flex-col bg-forest-dark p-6 text-white md:max-w-sm md:p-8"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-display text-lg font-bold">Featured</p>
                      <button onClick={() => setMenu(false)} aria-label="Close list" className="grid size-10 place-items-center rounded-full bg-white/10 transition hover:bg-citrus hover:text-forest-dark">
                        <X size={18} />
                      </button>
                    </div>
                    <ul className="mt-6 flex-1 space-y-3">
                      {SLIDES.map((s, i) => (
                        <motion.li key={s.id} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.08, ease }}>
                          <button
                            onClick={() => {
                              setMenu(false)
                              jumpTo(i)
                            }}
                            className={`flex w-full items-center gap-4 rounded-2xl p-3 text-left transition ${i === index ? 'bg-white/15' : 'hover:bg-white/10'}`}
                          >
                            <img src={img(s.product.image, 120, 120)} alt="" loading="lazy" className="size-14 shrink-0 rounded-full object-cover ring-2 ring-citrus/60" />
                            <span className="min-w-0">
                              <span className="block truncate font-semibold">{s.product.name}</span>
                              <span className="block text-sm text-white/60">{formatPrice(s.product.price)}</span>
                            </span>
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                    <button onClick={() => navigate('/products')} className="btn justify-center rounded-md bg-citrus font-semibold text-forest-dark hover:bg-white">
                      View All Products <ArrowRight size={18} />
                    </button>
                  </motion.aside>
                </>
              )}
            </AnimatePresence>
          </motion.div>
      </div>
    </section>
  )
}
