import { motion } from 'motion/react'

/** Transparent "About Us" heading band. */
export default function AboutBanner() {
  return (
    <div className="relative pt-12 text-center md:pt-16">
      {/* Heading sits on a full-width, see-through green band with square corners */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full bg-lime/15 px-4 py-8 sm:py-10 md:py-12"
      >
      <h2 className="relative font-display text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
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
      </motion.div>
    </div>
  )
}
