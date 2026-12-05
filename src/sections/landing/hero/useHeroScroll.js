import { useState } from 'react'
import { easeIn, easeInOut, easeOut, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'

// The hero's scroll timeline, as fractions (0–1) of the scroll through the pinned section
export const P = {
  hint: [0, 0.03], // "Scroll to explore" fades out
  flight: [0.03, 0.17], // big logo flies into the navbar (the navbar fades in meanwhile)
  content: [0.13, 0.21], // hero text + products fade in
  swapStart: 0.2, // first product change is centred one step after this
  swapStep: 0.1, // scroll per product
  swapWidth: 0.6, // share of each step the change itself takes (the rest the product rests)
  carry: [0.6, 0.75], // text leaves, the last product slides down and fills its gap in the Shop row
  picksStart: 0.655, // the other Shop cards appear (once the hero text has gone), leaving the gap
  preload: 0.565, // ...but are drawn (still transparent) here, while the last product rests and nothing moves
  pickGap: 0.025, // scroll between Shop cards
  more: [0.8, 0.84], // "View More" button appears
  shopView: 0.88, // where the navbar's "Shop" link lands: the whole Shop row and View More are in place
}

/** Middle of product i's part of the scroll (used by the bars / arrows). */
export const toProgress = (i) => P.swapStart + (i + 0.5) * P.swapStep

const clamp01 = (t) => Math.min(1, Math.max(0, t))
const smooth = (t) => t * t * (3 - 2 * t)
// Scroll progress → product position (0 … count-1, fractional mid-change), eased at each change
const toPosition = (count) => (v) => {
  const u = (v - P.swapStart) / P.swapStep
  const w = P.swapWidth
  let pos = 0
  for (let j = 1; j < count; j++) pos += smooth(clamp01((u - j + w / 2) / w))
  return pos
}

/**
 * Everything the hero animates from scroll: the front product, and motion values for each layer.
 * `target` is the deck's start and landing spot from useCarryTarget.
 */
export function useHeroScroll(ref, count, target) {
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  // Products glide after the scroll on a soft spring (no overshoot), so a wheel jump never jerks the cards;
  // the text switches halfway through each change
  const position = useSpring(useTransform(p, toPosition(count)), { stiffness: 210, damping: 32, mass: 0.5, restDelta: 0.0005 })
  const [index, setIndex] = useState(0)
  useMotionValueEvent(position, 'change', (v) => setIndex(Math.round(v)))

  const [c0, c1] = P.carry
  return {
    p,
    index,
    position,
    // Intro: big FRESH & BEST + scroll hint; the hint fades, then the logo flies up with the scroll
    hintOpacity: useTransform(p, P.hint, [1, 0]),
    flight: useTransform(p, P.flight, [0, 1]),
    // Hero: colour, text and products come in, then the text and colour leave for the Shop row
    tintOpacity: useTransform(p, [...P.flight, c0, c1], [0, 1, 1, 0]),
    // Like the page scrolling on: the text and the cards behind lift up and away while the front card goes down
    textOpacity: useTransform(p, [...P.content, c0, c0 + 0.07], [0, 1, 1, 0]),
    textY: useTransform(p, [c0, c0 + 0.08], ['0%', '-70%'], { ease: easeInOut }),
    deckOpacity: useTransform(p, P.content, [0, 1]),
    behind: useTransform(p, [c0, c0 + 0.07], [1, 0]),
    // The front product slides down from where it is (starting at once, while still big),
    // and only shrinks to the gap's size as it settles into the row (px, from useCarryTarget)
    deckLeft: useTransform(p, [c0, c1], [target.x0, target.x1], { ease: easeInOut }),
    deckTop: useTransform(p, [c0, c1], [target.y0, target.y1], { ease: easeOut }),
    deckScale: useTransform(p, [c0, c1], [target.s0, target.s1], { ease: easeIn }),
    shopIn: useTransform(p, [c0 + 0.05, c0 + 0.1], [0, 1]),
  }
}
