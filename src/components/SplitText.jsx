import { Fragment } from 'react'
import { motion } from 'motion/react'

/**
 * Word-by-word masked reveal. Animates on mount (immediate) or when scrolled into view.
 * `highlight` is a list of words to colour with `highlightClass`.
 */
export default function SplitText({ text, as = 'h2', className = '', delay = 0, immediate = false, highlight = [], highlightClass = 'text-lime' }) {
  const Tag = motion[as]
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.6 } }
  const words = text.split(' ')
  return (
    <Tag className={className} initial="hidden" {...trigger} transition={{ staggerChildren: 0.08, delayChildren: delay }} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={i}>
          {/* tiny bottom padding keeps descenders visible inside the mask; the negative margin cancels the extra line gap */}
          <span aria-hidden="true" className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className={`inline-block ${highlight.includes(word) ? highlightClass : ''}`}
              variants={{ hidden: { y: '110%', rotate: 6 }, show: { y: 0, rotate: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  )
}
