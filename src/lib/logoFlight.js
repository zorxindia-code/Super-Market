import { motionValue } from 'motion/react'

// Shared between the home hero and the navbar. Both rest at 1 (fully shown); while the home
// hero is on screen it hides them, then brings them in as its big logo flies up into place.

/** Opacity of the navbar logo. */
export const navLogoOpacity = motionValue(1)

/** How far the navbar itself is shown (0 = hidden, 1 = shown). */
export const navReveal = motionValue(1)
