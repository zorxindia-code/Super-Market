import { useLayoutEffect, useState } from 'react'

/**
 * Where the product deck starts in the hero and where it lands: the centre of the empty slot in
 * the Shop row, plus the scale that makes it exactly the slot's size. All in px, relative to the
 * stage. Re-measured on resize and once fonts have loaded (the heading's height moves the row).
 */
export function useCarryTarget(stageRef, deckRef, slotRef) {
  const [t, setT] = useState({ x0: 0, y0: 0, x1: 0, y1: 0, s1: 1 })

  useLayoutEffect(() => {
    const measure = () => {
      const stage = stageRef.current
      const deck = deckRef.current
      const slot = slotRef.current
      if (!stage || !deck || !slot || !deck.offsetWidth) return
      const lg = window.matchMedia('(min-width: 1024px)').matches
      const a = stage.getBoundingClientRect()
      const b = slot.getBoundingClientRect()
      setT({
        x0: a.width * (lg ? 0.68 : 0.5), // hero: right of the text (desktop) / centred (phones)
        y0: a.height * (lg ? 0.5 : 0.33),
        x1: b.left - a.left + b.width / 2,
        y1: b.top - a.top + b.height / 2,
        s1: b.width / deck.offsetWidth,
      })
    }
    measure()
    document.fonts?.ready.then(measure)
    const ro = new ResizeObserver(measure)
    ro.observe(stageRef.current)
    ro.observe(slotRef.current)
    return () => ro.disconnect()
  }, [stageRef, deckRef, slotRef])

  return t
}
