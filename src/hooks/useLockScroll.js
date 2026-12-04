import { useEffect } from 'react'
import { getLenis } from './useLenis.js'

/** Pause page scrolling while a drawer or popup is open, and close it with Escape. */
export function useLockScroll(active, onEscape) {
  useEffect(() => {
    if (!active) return
    const lenis = getLenis()
    lenis?.stop()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && onEscape?.()
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [active, onEscape])
}
