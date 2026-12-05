import { motion, useTransform } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import Container from '../../../components/Container.jsx'
import { scrollToId } from '../../../lib/scrollTo.js'
import { showCategory } from '../../../lib/shopFilter.js'
import Steps from './Steps.jsx'

const clamp01 = (t) => Math.min(1, Math.max(0, t))

/**
 * One product's copy. Its visibility comes straight from the scroll `position`: fully shown when
 * that product is in front, sliding up and out as the next one comes, rising in from below before.
 */
function Copy({ slide, i, position, front }) {
  const offset = useTransform(position, (c) => i - c) // 0 = in front, <0 = passed, >0 = coming
  const opacity = useTransform(offset, (o) => clamp01(1 - Math.abs(o) * 2.2))
  const y = useTransform(offset, (o) => Math.max(-1, Math.min(1, o)) * 48)
  const words = slide.title.split(' ')
  const Title = front ? 'h1' : 'p'

  return (
    <motion.div
      style={{ opacity, y }}
      aria-hidden={!front}
      className={`[grid-area:1/1] will-change-[transform,opacity] ${front ? '' : 'pointer-events-none'}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime sm:text-sm">{slide.product.category}</p>
      <Title className="mt-2 font-display text-3xl font-bold tiny:text-2xl leading-[1.08] tracking-tight text-forest-dark sm:text-5xl xl:text-6xl">
        {words.map((w, k) => (
          <span key={k} className={slide.highlight.includes(w) ? 'text-lime' : ''}>
            {w}
            {k < words.length - 1 && ' '}
          </span>
        ))}
      </Title>
      {/* Hidden on short phones so the products above keep enough room */}
      <p className="mt-3 line-clamp-2 max-w-lg text-sm short:hidden leading-relaxed text-ink/70 sm:line-clamp-none sm:text-base md:text-lg">{slide.text}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button tabIndex={front ? 0 : -1} onClick={() => showCategory(slide.product.category)} className="btn group rounded-full bg-forest-dark px-6 font-semibold text-white shadow-lg shadow-forest/20 hover:bg-forest sm:px-7">
          {slide.cta} <ArrowRight size={17} className="transition group-hover:translate-x-1" />
        </button>
        <button tabIndex={front ? 0 : -1} onClick={() => scrollToId('about')} className="btn rounded-full border border-forest-dark/30 bg-white/60 px-6 text-forest-dark hover:bg-white sm:px-7">
          About Us
        </button>
      </div>
    </motion.div>
  )
}

/** Hero copy for every product, stacked in one spot and swapped by scroll, plus the 01/04 bars. */
export default function HeroText({ slides, index, position, goTo, opacity, y, textRef }) {
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 z-10 will-change-[transform,opacity]">
      <Container className="flex h-full items-end pb-[calc(100lvh-100svh+1.5rem)] sm:pb-[calc(100lvh-100svh+2.5rem)] lg:items-center lg:pb-0">
        <div ref={textRef} className="w-full max-w-xl lg:w-1/2 lg:pr-8">
          {/* All copies share one grid cell, so the block is as tall as the longest one */}
          <div className="grid">
            {slides.map((s, i) => (
              <Copy key={s.id} slide={s} i={i} position={position} front={i === index} />
            ))}
          </div>
          <Steps index={index} count={slides.length} goTo={goTo} />
        </div>
      </Container>
    </motion.div>
  )
}
