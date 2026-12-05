import { memo } from 'react'
import { motion } from 'motion/react'

/** "Scroll to explore" hint under the big FRESH & BEST on the first screen; fades as you scroll. */
function Intro({ opacity }) {
  return (
    <motion.div style={{ opacity }} className="pointer-events-none absolute inset-x-0 top-[62%] z-30 px-5 text-center">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-ink/60 sm:text-sm">Scroll to explore</p>
      <span className="mx-auto mt-5 flex h-9 w-5 justify-center rounded-full border-2 border-forest-dark/40 pt-1.5">
        <motion.span
          animate={{ y: [0, 10, 0], opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="block h-2 w-1 rounded-full bg-forest-dark"
        />
      </span>
    </motion.div>
  )
}

export default memo(Intro)
