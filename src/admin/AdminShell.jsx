'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { BadgePercent, ExternalLink, LayoutDashboard, LogOut, Menu, Package, PackagePlus, Settings, ShoppingBag, Store, X } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import { logout } from '../server/actions/auth.js'
import { callAction } from '../lib/callAction.js'
import { useOrderAlerts } from './orders/useOrderAlerts.js'
import { Toast, useToast } from './Toast.jsx'
import StockAlert from './StockAlert.jsx'

const NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
  { label: 'Products', icon: Package, href: '/admin/products' },
  { label: 'Orders', icon: ShoppingBag, href: '/admin/orders' },
  { label: 'Sales', icon: Store, href: '/admin/sales' },
  { label: 'Purchases', icon: PackagePlus, href: '/admin/purchases' },
  { label: 'Offers', icon: BadgePercent, href: '/admin/offers' },
  { label: 'Settings', icon: Settings, href: '/admin/settings' },
]

/** A count on a sidebar link (pending orders, products low on stock); hidden at 0. */
const Badge = ({ count, label, tone = 'bg-citrus text-forest-dark' }) =>
  count > 0 && (
    <span aria-label={`${count} ${label}`} className={`ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-bold ${tone}`}>
      {count > 99 ? '99+' : count}
    </span>
  )

function SideNav({ onLogout, email, pending, lowStock }) {
  const path = usePathname()
  return (
    <div className="flex h-full flex-col bg-forest-dark p-5 text-white">
      <div className="rounded-2xl bg-white px-3 py-2.5"><Logo className="mx-auto" /></div>
      <nav className="mt-8 space-y-1">
        {NAV.map(({ label, icon: Icon, href }) => (
          <Link key={label} href={href} aria-current={path === href ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${path === href ? 'bg-white/15 text-white' : 'text-white/65 hover:bg-white/10 hover:text-white'}`}>
            <Icon size={18} /> {label}
            {href === '/admin/orders' && <Badge count={pending} label="new" />}
            {href === '/admin/products' && <Badge count={lowStock} label="low on stock" tone="bg-amber-400 text-amber-950" />}
          </Link>
        ))}
        <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white/65 transition hover:bg-white/10 hover:text-white">
          <ExternalLink size={18} /> View store
        </Link>
      </nav>
      <div className="mt-auto rounded-2xl bg-white/10 p-4">
        <p className="text-xs text-white/60">Signed in as</p>
        <p className="truncate text-sm font-semibold">{email}</p>
        <button onClick={onLogout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white/15 py-2 text-sm font-medium transition hover:bg-citrus hover:text-forest-dark">
          <LogOut size={16} /> Log out
        </button>
      </div>
    </div>
  )
}

/** Dashboard frame: fixed sidebar on desktop; top bar + slide-in menu on phones and tablets. */
// If the logout call can't reach the server, still leave the dashboard
const signOut = async () => {
  const res = await callAction(logout)
  if (res?.error) window.location.assign('/admin/login')
}

/** `fill`: on desktop the page is exactly one screen tall and its list scrolls inside (not the whole page). */
export default function AdminShell({ email, fill = false, children }) {
  const [open, setOpen] = useState(false)
  const [toast, showToast] = useToast()
  const { pending, stock } = useOrderAlerts(
    (o) => showToast(`New order #${o.id} from ${o.customer}`),
    (s) => showToast(`Stock running low: ${s.items.map((p) => p.name).join(', ')}`, 'error'),
  )
  const lowStock = stock.low + stock.out

  return (
    <div className="min-h-svh bg-paper lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">
        <SideNav onLogout={signOut} email={email} pending={pending} lowStock={lowStock} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-lime-light bg-white/90 px-4 py-3 backdrop-blur sm:px-6 lg:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} aria-label={pending || lowStock ? `Open menu, ${pending} new orders, ${lowStock} low on stock` : 'Open menu'} className="relative grid size-10 place-items-center rounded-xl text-forest hover:bg-lime-light">
          <Menu size={22} />
          {pending + lowStock > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-red-500 ring-2 ring-white" />}
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/50" />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }} className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
              <SideNav onLogout={signOut} email={email} pending={pending} lowStock={lowStock} />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/15 text-white">
                <X size={18} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className={`px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10 ${fill ? 'lg:flex lg:h-svh lg:flex-col lg:overflow-hidden' : ''}`}>
        <StockAlert stock={stock} />
        {children}
      </main>
      <Toast toast={toast} />
    </div>
  )
}
