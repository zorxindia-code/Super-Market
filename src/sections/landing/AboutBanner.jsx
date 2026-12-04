import { motion } from 'motion/react'

/** Transparent "About Us" heading band. */
export default function AboutBanner() {
  return (
    <div className="relative overflow-hidden bg-transparent py-12 text-center md:py-16">
      <h2 className="relative font-display text-5xl font-semibold tracking-tight [text-shadow:0_4px_10px_rgb(65_105_60/0.30),0_12px_32px_rgb(94_154_85/0.35)] sm:text-6xl md:text-7xl">
        <motion.span
          className="inline-block text-forest"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          About
        </motion.span>{' '}
        <motion.span
          className="inline-block text-lime"
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          Us
        </motion.span>
      </h2>
    </div>
  )
}
