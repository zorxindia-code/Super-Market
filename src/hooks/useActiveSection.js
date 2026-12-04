import { useEffect, useState } from 'react'
import { onNavScroll } from '../lib/scrollTo.js'

/**
 * Returns the id of the section currently in view.
 * A section is active once its top passes 35% of the viewport height; the one
 * that passed most recently (lowest on the page) wins, whatever the menu order.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    let target = null // while a nav click is scrolling, keep that link lit
    let raf = 0
    let unlock = 0

    const compute = () => {
      raf = 0
      if (target) return setActive(target)
      const line = window.innerHeight * 0.35
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) return setActive(lastOnPage(ids))

      let best = ids[0]
      let bestTop = -Infinity
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const top = el.getBoundingClientRect().top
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
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    compute()
    return () => {
      off()
      clearTimeout(unlock)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ids])

  return active
}

/** The section that sits lowest on the page (e.g. Contact when you hit the bottom). */
function lastOnPage(ids) {
  let last = ids[0]
  let max = -Infinity
  for (const id of ids) {
    const el = document.getElementById(id)
    if (el && el.offsetTop > max) {
      max = el.offsetTop
      last = id
    }
  }
  return last
}
