import { useLayoutEffect, useState } from 'react'

const GAP = 16 // px kept clear around the product stack on phones
// The stack fans out to the right: the back card's right edge sits this many card-widths
// right of the front card's centre (from Deck.jsx's poses), the front card's left edge 0.5 left of it.
const FAN_RIGHT = 1.03
const FAN_LEFT = 0.5

/**
 * Where the product deck starts in the hero (x0, y0, scale s0) and where it lands: the centre of
 * the empty slot in the Shop row, plus the scale that makes it exactly the slot's size. All in px,
 * relative to the stage. Re-measured on resize and once fonts have loaded.
 *
 * Phones: the stack goes in the free space above the hero text (measured, so it never overlaps the
 * text on any screen height), centred as a whole fan, grown on tall phones and shrunk on short ones.
 */
export function useCarryTarget(stageRef, deckRef, slotRef, textRef) {
  const [t, setT] = useState({ x0: 0, y0: 0, s0: 1, x1: 0, y1: 0, s1: 1 })

  useLayoutEffect(() => {
    const measure = () => {
      const stage = stageRef.current
      const deck = deckRef.current
      const slot = slotRef.current
      const text = textRef?.current
      if (!stage || !deck || !slot || !text || !deck.offsetWidth) return
      const lg = window.matchMedia('(min-width: 1024px)').matches
      const a = stage.getBoundingClientRect()
      const b = slot.getBoundingClientRect()
      const w = deck.offsetWidth
      const h = deck.offsetHeight
      const end = { x1: b.left - a.left + b.width / 2, y1: b.top - a.top + b.height / 2, s1: b.width / w }

      if (lg) return setT({ x0: a.width * 0.68, y0: a.height * 0.5, s0: 1, ...end })

      // offsetTop ignores the text's scroll animation, so this is right at any scroll position
      const room = text.offsetTop - GAP * 2
      const s0 = Math.max(0.5, Math.min(1.3, room / h, (a.width - GAP * 2) / ((FAN_LEFT + FAN_RIGHT) * w)))
      setT({
        x0: a.width / 2 - ((FAN_RIGHT - FAN_LEFT) / 2) * w * s0, // centre the whole fan, not just the front card
        y0: GAP + room / 2, // middle of the free space above the text
        s0,
        ...end,
      })
    }
    measure()
    document.fonts?.ready.then(measure)
    const ro = new ResizeObserver(measure)
    for (const r of [stageRef, slotRef, textRef]) if (r?.current) ro.observe(r.current)
    return () => ro.disconnect()
  }, [stageRef, deckRef, slotRef, textRef])

  return t
}
