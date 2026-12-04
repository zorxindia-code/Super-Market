import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ChevronLeft, ChevronRight, Star, Truck } from 'lucide-react'
import Container from '../../components/Container.jsx'
import SplitText from '../../components/SplitText.jsx'
import { img } from '../../data/images.js'
import { scrollToId } from '../../lib/scrollTo.js'
import { showCategory } from '../../lib/shopFilter.js'

const ease = [0.22, 1, 0.36, 1]
const DURATION = 6 // seconds per slide

const slides = [
  {
    image: '1542838132-92c53300491e',
    title: 'Fresh Groceries For The Good Life',
    highlight: ['Fresh', 'Good', 'Life'],
    text: 'Vegetables, fruits, dairy and pantry staples, picked every morning and delivered to your door the same day.',
    cta: 'Shop Now',
    category: 'All',
  },
  {
    image: '1610832958506-aa56368176cf',
    title: 'Juicy Fruits, Picked Daily',
    highlight: ['Juicy', 'Fruits,'],
    text: 'Mangoes, papayas, avocados, berries and more, sourced from trusted farms and checked by hand.',
    cta: 'Shop Fruits',
    category: 'Fruits',
  },
  {
    image: '1488459716781-31db52582fe9',
    title: 'Vegetables Your Family Will Love',
    highlight: ['Vegetables'],
    text: 'Crisp greens, ripe tomatoes and colourful peppers, restocked every day so they reach you at their best.',
    cta: 'Shop Vegetables',
    category: 'Vegetables',
  },
  {
    image: '1578916171728-46686eac8d58',
    title: 'Everything You Need, Under One Roof',
    highlight: ['Everything'],
    text: 'From rice and spices to snacks, drinks and home care, your whole shopping list in one place.',
    cta: 'Browse All',
    category: 'All',
  },
]

export default function Hero() {
  const ref = useRef(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const progress = useMotionValue(0)
  const timer = useRef(null)

  const go = useCallback((i) => setIndex((i + slides.length) % slides.length), [])

  // Autoplay with a pausable progress value that drives the slide bars
  useEffect(() => {
    progress.set(0)
    timer.current = animate(progress, 1, { duration: DURATION, ease: 'linear', onComplete: () => go(index + 1) })
    return () => timer.current?.stop()
  }, [index, go, progress])

  useEffect(() => {
    if (paused) timer.current?.pause()
    else timer.current?.play()
  }, [paused, index])

  // Scroll: image sinks and zooms, content lifts and fades
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -120])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const slide = slides[index]

  return (
    <section
      id="home"
      ref={ref}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className="relative mt-20 h-[calc(100svh-5rem)] min-h-[560px] overflow-hidden bg-forest-dark text-white sm:min-h-[620px]"
    >
      {/* Slides */}
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.image}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <motion.img
              src={img(slide.image, 1920, 1080)}
              alt=""
              fetchPriority={index === 0 ? 'high' : 'auto'}
              initial={{ scale: 1.18 }}
              animate={{ scale: 1 }}
              transition={{ duration: DURATION + 1.5, ease: 'linear' }}
              className="size-full object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Green overlays for legibility */}
      <div className="absolute inset-0 bg-forest-dark/60 md:bg-transparent md:bg-gradient-to-r md:from-forest-dark/95 md:via-forest/70 md:to-forest/10" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-forest-dark/80 to-transparent" />

      {/* Content */}
      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative flex h-full items-center pb-20 md:pb-16">
        <Container>
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div key={index} exit={{ opacity: 0, y: -20, transition: { duration: 0.35 } }}>
                <SplitText
                  immediate
                  as="h1"
                  text={slide.title}
                  highlight={slide.highlight}
                  highlightClass="text-citrus"
                  delay={0.25}
                  className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl xl:text-7xl"
                />
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.7 }}
                  className="mt-4 max-w-lg text-base leading-relaxed text-white/85 sm:mt-5 md:text-lg"
                >
                  {slide.text}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.75, duration: 0.7 }}
                  className="mt-7 flex flex-wrap gap-3 sm:mt-8"
                >
                  <button onClick={() => showCategory(slide.category)} className="btn group rounded-full bg-citrus px-6 font-semibold sm:px-7 text-forest-dark shadow-lg shadow-black/20 hover:bg-white">
                    {slide.cta} <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                  </button>
                  <button onClick={() => scrollToId('about')} className="btn rounded-full border border-white/40 px-6 text-white sm:px-7 backdrop-blur hover:bg-white/10">
                    About Us
                  </button>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </Container>
      </motion.div>

      {/* Bottom bar: slide progress, arrows, floating info card */}
      <div className="absolute inset-x-0 bottom-5 md:bottom-10">
        <Container className="flex items-end justify-between gap-6">
          <div className="flex items-center gap-3 sm:gap-5">
            <p className="font-display text-sm font-semibold tabular-nums">
              <span className="text-2xl text-citrus">{String(index + 1).padStart(2, '0')}</span>
              <span className="text-white/50"> / {String(slides.length).padStart(2, '0')}</span>
            </p>
            <div className="flex gap-2">
              {slides.map((s, i) => (
                <button key={s.image} onClick={() => go(i)} aria-label={`Show slide ${i + 1}`} className="group py-3">
                  <span className="block h-1 w-8 overflow-hidden rounded-full bg-white/25 transition group-hover:bg-white/40 sm:w-10 md:w-14">
                    {i < index && <span className="block h-full w-full bg-citrus" />}
                    {i === index && <motion.span style={{ scaleX: progress }} className="block h-full w-full origin-left bg-citrus" />}
                  </span>
                </button>
              ))}
            </div>
            <div className="hidden gap-2 sm:flex">
              <button onClick={() => go(index - 1)} aria-label="Previous slide" className="grid size-10 place-items-center rounded-full border border-white/30 transition hover:bg-citrus hover:text-forest">
                <ChevronLeft size={18} />
              </button>
              <button onClick={() => go(index + 1)} aria-label="Next slide" className="grid size-10 place-items-center rounded-full border border-white/30 transition hover:bg-citrus hover:text-forest">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8, ease }}
            className="hidden items-center gap-5 rounded-2xl border border-white/15 bg-white/10 p-4 pr-6 backdrop-blur-md lg:flex"
          >
            <span className="grid size-12 place-items-center rounded-xl bg-citrus text-forest"><Truck size={22} /></span>
            <div className="leading-tight">
              <p className="font-semibold">Free delivery</p>
              <p className="text-sm text-white/70">on orders over ₹2,000</p>
            </div>
            <span className="h-10 w-px bg-white/20" />
            <div className="leading-tight">
              <p className="flex items-center gap-1 font-semibold">4.8 <Star size={14} className="fill-citrus text-citrus" /></p>
              <p className="text-sm text-white/70">2,000+ reviews</p>
            </div>
          </motion.div>
        </Container>
      </div>
    </section>
  )
}
