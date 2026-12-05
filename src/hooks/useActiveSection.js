import { useEffect, useState } from 'react'
import { onNavScroll } from '../lib/scrollTo.js'

/**
 * Returns the id of the section currently in view.
 * A section is active once its top passes 35% of the viewport height; the one
 * that passed most recently (lowest on the page) wins, whatever the menu order.
 * Section positions are measured only when the page changes size; while scrolling it is plain
 * arithmetic on scrollY, so scrolling never forces the browser to re-calculate the layout.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    let target = null // while a nav click is scrolling, keep that link lit
    let raf = 0
    let unlock = 0
    let tops = [] // [id, page y of the section's top]
    let pageHeight = 0
    let viewHeight = 0

    const measure = () => {
      tops = ids.map((id) => [id, document.getElementById(id)]).filter(([, el]) => el).map(([id, el]) => [id, el.getBoundingClientRect().top + window.scrollY])
      pageHeight = document.documentElement.scrollHeight
      viewHeight = window.innerHeight
    }

    const compute = () => {
      raf = 0
      if (target) return setActive(target)
      const y = window.scrollY
      if (viewHeight + y >= pageHeight - 4) return setActive(lastOnPage(tops, ids[0]))

      const line = y + viewHeight * 0.35
      let best = ids[0]
      let bestTop = -Infinity
      for (const [id, top] of tops) {
        if (top <= line && top > bestTop) {
          bestTop = top
          best = id
        }
      }
      setActive(best)
    }
    const schedule = () => raf || (raf = requestAnimationFrame(compute))

    const off = onNavScroll((id) => {
      target = id
      clearTimeout(unlock)
      if (id) {
        setActive(id)
        // safety net: if the user interrupts the scroll, go back to tracking after 1.6s
        unlock = setTimeout(() => {
          target = null
          schedule()
        }, 1600)
      } else schedule()
    })
    // Lazy sections load later and images change heights: re-measure whenever the page resizes
    const remeasure = () => {
      measure()
      schedule()
    }
    const ro = new ResizeObserver(remeasure)
    ro.observe(document.body)
    window.addEventListener('resize', remeasure) // window height alone (e.g. phone address bar)
    window.addEventListener('scroll', schedule, { passive: true })
    measure()
    compute()
    return () => {
      off()
      ro.disconnect()
      clearTimeout(unlock)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', remeasure)
    }
  }, [ids])

  return active
}

/** The section that sits lowest on the page (e.g. Contact when you hit the bottom). */
function lastOnPage(tops, fallback) {
  let last = fallback
  let max = -Infinity
  for (const [id, top] of tops) {
    if (top > max) {
      max = top
      last = id
    }
  }
  return last
}
