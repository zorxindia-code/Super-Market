import { useEffect } from 'react'
import Lenis from 'lenis'

let lenis = null
export const getLenis = () => lenis

/** Smooth, inertia-based page scrolling. Skipped when the user prefers reduced motion. */
export function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // lerp (not a fixed duration): follows the wheel closely, so scrolling never feels held back
    lenis = new Lenis({ lerp: 0.12, smoothWheel: true })
    let raf
    const loop = (t) => {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenis = null
    }
  }, [])
}
