import { User } from 'lucide-react'
import { useAccount } from '../../hooks/useAccount.js'

/**
 * Navbar button that opens the login popup. Logged in, it shows the user icon in a green circle
 * and the shopper's first name (on phones just the circle, to keep the bar from crowding).
 */
export default function AccountButton({ onClick }) {
  const account = useAccount()
  if (!account) {
    return (
      <button onClick={onClick} aria-label="Login" className="grid size-10 place-items-center rounded-full text-forest transition hover:bg-lime-light">
        <User size={20} />
      </button>
    )
  }
  const first = account.name.trim().split(/\s+/)[0]
  return (
    <button
      onClick={onClick}
      aria-label={`Your account, ${account.name}`}
      title={account.name}
      className="flex h-10 items-center gap-2 rounded-full text-forest transition hover:bg-lime-light sm:pl-1 sm:pr-3.5"
    >
      <span className="grid size-10 place-items-center rounded-full bg-forest text-white sm:size-8"><User size={17} /></span>
      <span className="hidden max-w-28 truncate text-sm font-medium sm:block">{first}</span>
    </button>
  )
}
