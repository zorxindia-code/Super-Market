import { useLayoutEffect } from 'react'
import { P } from './useHeroScroll.js'
import { NAV_OFFSET } from '../../../lib/scrollTo.js' // scrollToId puts an element's top this far below the top of the window

/**
 * Places the invisible #shop marker so that scrolling to it (scrollToId) lands exactly where the
 * hero shows the finished Shop row (P.shopView). Re-placed whenever the hero or window resizes.
 */
export function useShopAnchor(sectionRef, anchorRef) {
  useLayoutEffect(() => {
    const place = () => {
      const section = sectionRef.current
      const anchor = anchorRef.current
      if (!section || !anchor) return
      const range = section.offsetHeight - window.innerHeight // scroll through the pinned hero
      anchor.style.top = `${P.shopView * range + NAV_OFFSET}px`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(sectionRef.current)
    window.addEventListener('resize', place)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [sectionRef, anchorRef])
}
