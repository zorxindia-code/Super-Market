import { useEffect, useState } from 'react'
import { useAccount } from '../../hooks/useAccount.js'
import { askLogin } from '../../hooks/loginPrompt.js'

/**
 * Orders need a login. Returns { checkout, cancel }: checkout() goes straight on (goOn) for a
 * logged-in shopper; otherwise it opens the login popup and goes on once they have logged in.
 * cancel() forgets the wait (the cart was closed).
 */
export function useCheckoutGate(goOn) {
  const account = useAccount()
  const [waiting, setWaiting] = useState(false)
  useEffect(() => {
    if (!waiting || !account) return
    setWaiting(false)
    goOn()
  }, [waiting, account, goOn])

  const checkout = () => {
    if (account) return goOn()
    setWaiting(true)
    askLogin('Please log in to checkout.')
  }
  return { checkout, cancel: () => setWaiting(false) }
}
