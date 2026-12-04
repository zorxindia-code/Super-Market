import { useCallback, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useActiveSection } from '../hooks/useActiveSection.js'
import { Menu, ShoppingBag, User, X } from 'lucide-react'
import Container from './Container.jsx'
import Logo from './Logo.jsx'
import LoginModal from './LoginModal.jsx'
import { NAV } from './NavLinks.js'
import { useCart } from '../context/CartContext.jsx'
import { scrollToId } from '../lib/scrollTo.js'
import { navigate } from '../lib/nav.js'

const SECTION_IDS = NAV.map((n) => n.id)

export default function Navbar() {
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)
  const [login, setLogin] = useState(false)
  const closeLogin = useCallback(() => setLogin(false), [])
  const { count, open: openCart } = useCart()

  const { pathname } = useLocation()
  const spied = useActiveSection(SECTION_IDS)
  const active = pathname === '/products' ? 'shop' : spied
  useMotionValueEvent(scrollY, 'change', (y) => setSolid(y > 20))

  const shopNow = () => {
    setMenu(false)
    navigate('/products')
  }

  const go = (id) => {
    if (menu) {
      setMenu(false)
      setTimeout(() => scrollToId(id), 250)
    } else scrollToId(id)
  }

  return (
    <>
      <motion.header
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 bg-white transition-shadow duration-300 ${solid ? 'shadow-[0_4px_20px_rgb(0_0_0/0.08)]' : ''}`}
      >
        <Container className={`flex items-center justify-between gap-4 transition-all duration-300 ${solid ? 'h-16' : 'h-20'}`}>
          <Logo />

          <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
            {NAV.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault()
                  go(id)
                }}
                className="group relative py-2 text-base"
              >
                <span className={`transition-colors ${active === id ? 'font-medium text-forest' : 'text-ink/70 group-hover:text-forest'}`}>{label}</span>
                {active === id ? (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded bg-forest" />
                ) : (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded bg-forest/40 transition-transform duration-300 group-hover:scale-x-100" />
                )}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setLogin(true)}
              aria-label="Login"
              className="grid size-10 place-items-center rounded-full text-forest transition hover:bg-lime-light"
            >
              <User size={20} />
            </button>
            <button
              onClick={openCart}
              aria-label={`Open cart, ${count} items`}
              className="relative grid size-10 place-items-center rounded-full text-forest transition hover:bg-lime-light"
            >
              <ShoppingBag size={20} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-citrus px-1 text-[10px] font-bold text-ink"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button onClick={shopNow} className="ml-1 hidden rounded-full bg-lime px-5 py-2.5 text-base font-medium text-white transition hover:-translate-y-0.5 hover:bg-forest hover:shadow-lg sm:block">
              Shop Now
            </button>
            <button
              onClick={() => setMenu((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={menu}
              className="grid size-10 place-items-center rounded-md text-forest hover:bg-lime-light lg:hidden"
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </Container>

        <AnimatePresence>
          {menu && (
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
      </motion.header>

      <LoginModal open={login} onClose={closeLogin} />
    </>
  )
}
