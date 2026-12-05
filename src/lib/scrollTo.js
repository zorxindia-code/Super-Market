import { getLenis } from '../hooks/useLenis.js'
import { isHome, navigate } from './nav.js'

const NAV_OFFSET = 64 // height of the fixed navbar once scrolled

let listeners = []
/** Notified with the target id when a programmatic scroll starts, and null when it ends. */
export const onNavScroll = (fn) => {
  listeners.push(fn)
  return () => (listeners = listeners.filter((l) => l !== fn))
}
const emit = (v) => listeners.forEach((l) => l(v))

/**
 * Smooth-scroll so the section's top sits right under the navbar.
 * From another page (e.g. /products) it goes back to the home page first.
 */
export function scrollToId(id, { immediate = false } = {}) {
  if (!isHome()) {
    navigate(id === 'home' ? '/' : `/#${id}`)
    return true
  }

  const el = id === 'home' ? null : document.getElementById(id)
  if (id !== 'home' && !el) return false

  const top = el ? el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET : 0
  window.history.replaceState(window.history.state, '', id === 'home' ? '/' : `/#${id}`)
  emit(id)

  const lenis = getLenis()
  if (lenis) {
    lenis.resize() // just after a page change Lenis may still have the old page's height as its limit
    lenis.scrollTo(top, { duration: immediate ? 0 : 1.2, immediate, force: true, onComplete: () => emit(null) })
  } else {
    window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' })
    setTimeout(() => emit(null), immediate ? 0 : 900)
  }
  return true
}

/** Jump to the top of the page instantly (used when changing pages). */
export function scrollToTop() {
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
  else window.scrollTo(0, 0)
}
