import Link from 'next/link'
import { Package } from 'lucide-react'
import { useAccount } from '../../hooks/useAccount.js'

/** Navbar link to "My Orders", only for a logged-in shopper (orders belong to an account). */
export default function OrdersButton() {
  const account = useAccount()
  if (!account) return null
  return (
    <Link href="/orders" aria-label="My orders" title="My orders" className="flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-forest transition hover:bg-lime-light">
      <Package size={20} />
      <span className="hidden text-sm font-medium md:inline">My orders</span>
    </Link>
  )
}
