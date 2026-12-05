import { motion } from 'motion/react'

const fade = { duration: 1.3, ease: 'easeInOut' }

/** Two-layer wave along the bottom of the hero, recoloured for each product. */
export default function Wave({ color }) {
  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[26%] w-full">
      <motion.path
        initial={false}
        animate={{ fill: color }}
        transition={fade}
        opacity={0.3}
        d="M0,110 C260,30 520,190 780,140 C1040,90 1240,20 1440,70 L1440,320 L0,320 Z"
      />
      <motion.path
        initial={false}
        animate={{ fill: color }}
        transition={fade}
        d="M0,170 C240,90 480,250 740,200 C1000,150 1210,80 1440,130 L1440,320 L0,320 Z"
      />
    </svg>
  )
}
