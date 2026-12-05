'use client'

import { Suspense, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import CartDrawer from './CartDrawer.jsx'
import ScrollProgress from './ScrollProgress.jsx'
import NavBridge from './NavBridge.jsx'
import { useLenis } from '../hooks/useLenis.js'
import { scrollToId, scrollToTop } from '../lib/scrollTo.js'

/** Shared frame of the public site (navbar, footer, cart). The page goes in `children`. */
export default function Layout({ children }) {
  useLenis()
  const pathname = usePathname()

  // New page: start at the top. A link like /#about: scroll to that section once it has loaded.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) {
      scrollToTop()
      return
    }
    let tries = 0
    const timer = setInterval(() => {
      if (document.getElementById(id) || ++tries > 40) {
        clearInterval(timer)
        scrollToId(id)
      }
    }, 80)
    return () => clearInterval(timer)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <NavBridge />
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-screen" />}>
          {children}
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
