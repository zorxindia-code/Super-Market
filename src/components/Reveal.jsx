import { motion } from 'motion/react'

const offsets = { up: [0, 40], down: [0, -40], left: [-60, 0], right: [60, 0], none: [0, 0] }

/** Fades + slides children in when they scroll into view. */
export default function Reveal({ children, from = 'up', delay = 0, className = '', as = 'div', amount = 0.25 }) {
  const [x, y] = offsets[from]
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  )
}

/** Parent + child pair for staggered lists. */
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}
export const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}
