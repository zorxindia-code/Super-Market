import { AnimatePresence, motion } from 'motion/react'
import Container from './Container.jsx'
import { NAV } from './NavLinks.js'

/** Drop-down nav for small screens. */
export default function MobileMenu({ open, active, go, shopNow }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.nav initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-lime-light bg-white lg:hidden">
          <Container className="py-2">
            {NAV.map(({ id, label }, i) => (
              <motion.button
                key={id}
                onClick={() => go(id)}
                initial={{ x: -16, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`block w-full border-b border-lime-light/70 py-3.5 text-left text-lg ${active === id ? 'font-semibold text-forest' : 'text-ink/70'}`}
              >
                {label}
              </motion.button>
            ))}
            <button onClick={shopNow} className="mt-4 mb-2 w-full rounded-full bg-lime py-3 text-base font-semibold text-white sm:hidden">
              Shop Now
            </button>
          </Container>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
