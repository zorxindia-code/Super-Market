import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useActiveSection } from '../hooks/useActiveSection.js'
import { Menu, X } from 'lucide-react'
import Container from './Container.jsx'
import Logo from './Logo.jsx'
import LoginModal from './LoginModal.jsx'
import AccountButton from './account/AccountButton.jsx'
import OrdersButton from './account/OrdersButton.jsx'
import { useLoginPopup } from './account/useLoginPopup.js'
import MobileMenu from './MobileMenu.jsx'
import CartButton from './CartButton.jsx'
import DesktopNav from './DesktopNav.jsx'
import { NAV } from './NavLinks.js'
import { scrollToId } from '../lib/scrollTo.js'
import { navigate } from '../lib/nav.js'
import { navLogoOpacity, navReveal } from '../lib/logoFlight.js'

const SECTION_IDS = NAV.map((n) => n.id)

export default function Navbar() {
  const { scrollY } = useScroll()
  // Fully hidden (not clickable) while the home hero keeps the navbar out of sight
  const navHidden = useTransform(navReveal, (v) => (v < 0.02 ? 'hidden' : 'visible'))
  const [menu, setMenu] = useState(false)
  const login = useLoginPopup()

  const pathname = usePathname()
  const spied = useActiveSection(SECTION_IDS)
  const active = pathname === '/products' ? 'shop' : spied
  // Clear while over the home hero; white with a soft shadow once the hero has scrolled away.
  // The hero's end is measured when its size changes (after hydration, on resize), never per scroll frame.
  const [clear, setClear] = useState(pathname === '/')
  const heroEnd = useRef(0)
  useEffect(() => {
    const measure = () => {
      const hero = pathname === '/' && document.getElementById('home')
      heroEnd.current = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight : 0
      setClear(window.scrollY < heroEnd.current)
    }
    measure()
    const hero = document.getElementById('home')
    const ro = new ResizeObserver(measure)
    if (hero) ro.observe(hero)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [pathname])
  useMotionValueEvent(scrollY, 'change', (y) => setClear(y < heroEnd.current))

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
        style={{ opacity: navReveal, visibility: navHidden }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 ${clear ? 'bg-transparent' : 'bg-white shadow-[0_4px_20px_rgb(0_0_0/0.08)]'}`}
      >
        {/* A steady 80px: any lower and the logo's leaf touches the scroll-progress line at the top */}
        <Container className="flex h-20 items-center justify-between gap-4">
          {/* Hidden on the home page until the hero's big logo has flown up into this spot.
              mt-2.5 = room for the leaf that pokes out above the words, so the whole mark sits centred */}
          <motion.div data-nav-logo style={{ opacity: navLogoOpacity }} className="mt-2.5 flex">
            <Logo />
          </motion.div>

          <DesktopNav active={active} go={go} />

          <div className="flex items-center gap-1 sm:gap-2">
            <AccountButton onClick={login.show} />
            <OrdersButton />
            <CartButton />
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

        <MobileMenu open={menu} active={active} go={go} shopNow={shopNow} />
      </motion.header>

      <LoginModal open={login.open} onClose={login.close} notice={login.notice} closeOnLogin={login.closeOnLogin} />
    </>
  )
}
