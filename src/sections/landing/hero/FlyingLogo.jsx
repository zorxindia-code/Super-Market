import { memo, useEffect, useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useMotionValueEvent } from 'motion/react'
import Logo from '../../../components/Logo.jsx'
import { navLogoOpacity, navReveal } from '../../../lib/logoFlight.js'

const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)
const SETTLE = 30 // frames to keep following after a change (layout can still settle for a few frames)

/**
 * Big "FRESH & BEST" in the middle of the hero, shown from the start with the navbar hidden.
 * `flight` (0–1) brings the navbar in, then shrinks the logo into the navbar logo's spot,
 * where the real navbar logo takes over.
 */
function FlyingLogo({ flight, className = '' }) {
  const spot = useRef(null)
  const busy = useRef(SETTLE)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const scale = useMotionValue(1)
  const opacity = useMotionValue(0)
  const height = useMotionValue(0)

  // Hide the navbar (and its logo) while this page owns them; give them back when leaving the page
  useEffect(() => {
    navLogoOpacity.set(0)
    navReveal.set(0)
    const wake = () => (busy.current = SETTLE)
    window.addEventListener('resize', wake)
    window.addEventListener('scroll', wake, { passive: true })
    return () => {
      window.removeEventListener('resize', wake)
      window.removeEventListener('scroll', wake)
      navLogoOpacity.set(1)
      navReveal.set(1)
    }
  }, [])
  useMotionValueEvent(flight, 'change', () => (busy.current = SETTLE))

  // Measure only while something is moving; once the logo has landed and the page is still, do nothing
  useAnimationFrame(() => {
    if (busy.current <= 0) return
    const f = Math.min(1, Math.max(0, flight.get()))
    const done = f >= 0.998 // hand over to the real navbar logo once it has landed
    navReveal.set(Math.min(1, f * 2.5)) // the navbar is in before the logo gets there
    opacity.set(done ? 0 : 1)
    navLogoOpacity.set(done ? 1 : 0)
    if (done) {
      busy.current = 0
      return
    }
    busy.current--
    const el = spot.current
    const nav = document.querySelector('[data-nav-logo]')
    if (!el || !nav) return
    const a = el.getBoundingClientRect()
    const b = nav.getBoundingClientRect()
    if (!b.width) return
    const t = smooth(f)
    height.set(a.width * (b.height / b.width)) // the spot keeps the logo's shape
    x.set(lerp(a.left, b.left, t))
    y.set(lerp(a.top, b.top, t))
    scale.set(lerp(a.width / b.width, 1, t))
  })

  return (
    <>
      <motion.div ref={spot} style={{ height }} className={className} />
      <motion.div
        inert
        aria-hidden="true"
        style={{ x, y, scale, opacity }}
        className="pointer-events-none fixed left-0 top-0 z-[55] flex origin-top-left will-change-transform"
      >
        <Logo />
      </motion.div>
    </>
  )
}

export default memo(FlyingLogo)
