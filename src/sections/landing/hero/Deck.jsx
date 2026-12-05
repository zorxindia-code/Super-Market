import { motion, useTransform } from 'motion/react'
import { formatPrice } from '../../../data/products.js'
import { img } from '../../../data/images.js'

const lerp = (a, b, t) => a + (b - a) * t
const GONE_X = -30 // % — the front product drifts this far left while it fades (short, so it doesn't cross the text)

/**
 * Where a card sits for a fractional depth d (0 = front … n-1 = back of the line).
 * Cards stay solid (see-through cards showed each other's photos and names through them);
 * a white veil dims the ones further back instead.
 * Between n-1 and n is the card leaving the front: first half it slides off left and fades,
 * second half it fades back in at the back of the line. Scrolling up runs this in reverse.
 */
function poseAt(d, n) {
  // z only steps when a card passes another (a zIndex change every frame re-sorts the layers)
  if (d <= n - 1) return { x: d * 24, scale: 1 - d * 0.13, opacity: 1, veil: d * 0.18, z: 100 - Math.ceil(d - 1e-6) * 10 }
  const t = n - d // 0 = still at the front, 1 = arrived at the back
  if (t < 0.5) {
    const k = t / 0.5
    // Fades out early in its slide, so it doesn't sit half see-through over the new front card
    return { x: lerp(0, GONE_X, k), scale: lerp(1, 0.82, k), opacity: Math.max(0, 1 - k * 2.2), veil: 0, z: 110 }
  }
  return { ...poseAt(n - 1, n), opacity: (t - 0.5) / 0.5 }
}

// Only the front card (or the one leaving the front) shows its name
const labelAt = (d, n) => (d < 0.5 ? 1 - d * 2 : d > n - 0.5 ? 1 : 0)

function Card({ s, i, n, position, behind, front }) {
  const p = s.product
  const depth = useTransform(position, (c) => (((i - c) % n) + n) % n)
  const x = useTransform(depth, (d) => `${poseAt(d, n).x}%`)
  const scale = useTransform(depth, (d) => poseAt(d, n).scale)
  const zIndex = useTransform(depth, (d) => Math.round(poseAt(d, n).z))
  const veil = useTransform(depth, (d) => poseAt(d, n).veil)
  const label = useTransform(depth, (d) => labelAt(d, n))
  // During "How it works" every card but the front one fades away and lifts up out of the way,
  // like the hero text, while the front card slides down. One layer per card does all of it.
  const opacity = useTransform([depth, behind], ([d, b]) => poseAt(d, n).opacity * (d < 0.5 ? 1 : b))
  const y = useTransform([depth, behind], ([d, b]) => (d < 0.5 ? 0 : (1 - b) * -420 * poseAt(d, n).scale))

  return (
    <motion.div
      style={{ x, y, scale, opacity, zIndex, transformOrigin: '50% 100%' }}
      className="absolute inset-0 overflow-hidden rounded-[2rem] will-change-[transform,opacity] border-4 border-white bg-white shadow-[0_30px_60px_-25px_rgb(30_60_30/0.55)]"
    >
      <img src={img(p.image, 700, 875)} alt={front ? p.name : ''} loading="eager" decoding="async" draggable={false} className="size-full object-cover" />
      <motion.div style={{ opacity: veil }} className="absolute inset-0 bg-white will-change-[opacity]" />
      <motion.div style={{ opacity: label }} className="absolute inset-0 will-change-[opacity]">
        {p.tag && <span className="absolute left-4 top-4 rounded-full bg-citrus px-3 py-1 text-xs font-semibold text-forest-dark">{p.tag}</span>}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 pt-12 text-white sm:p-5 sm:pt-16">
          <p className="font-display text-lg font-bold leading-tight sm:text-2xl">{p.name}</p>
          <p className="mt-0.5 text-sm text-white/80">
            {formatPrice(p.price)} <span className="text-white/60">/ {p.unit}</span>
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

/** Row of product cards that moves with the scroll (`position`: 0 … n-1). */
export default function Deck({ slides, index, position, behind }) {
  return (
    <div className="relative size-full">
      {slides.map((s, i) => (
        <Card key={s.id} s={s} i={i} n={slides.length} position={position} behind={behind} front={i === index} />
      ))}
    </div>
  )
}
