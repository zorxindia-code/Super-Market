import { memo } from 'react'
import { motion, useTransform } from 'motion/react'
import Wave from './Wave.jsx'

const clamp01 = (t) => Math.min(1, Math.max(0, t))

/**
 * One full layer (page tint + wave) per product, stacked. Each layer fades in exactly as its card
 * comes to the front, driven by the same scroll `position` as the cards, so colour and card move
 * together. Only opacity changes: the GPU blends the layers, nothing is repainted while scrolling.
 */
function Layer({ slide, i, position }) {
  // The first layer is always there; later ones cover it (no see-through dip mid-change)
  const opacity = useTransform(position, (c) => (i === 0 ? 1 : clamp01(c - i + 1)))
  return (
    <motion.div style={{ opacity, backgroundColor: slide.tint }} className="absolute inset-0 will-change-[opacity]">
      <Wave color={slide.wave} />
    </motion.div>
  )
}

function Tint({ slides, position }) {
  return slides.map((s, i) => <Layer key={s.id} slide={s} i={i} position={position} />)
}

export default memo(Tint)
