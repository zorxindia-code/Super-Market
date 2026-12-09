import { useCallback, useEffect, useState } from 'react'

const FAILED = "Google sign-in didn't work. Please try again."

/**
 * After a failed Google login the server sends the shopper back with ?login=google-failed.
 * This takes that flag off the address, calls onFail (to reopen the login popup) and returns the message.
 * A successful login needs nothing here: the page loads fresh and useAccount asks who is logged in.
 */
export function useGoogleReturn(onFail) {
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('login') !== 'google-failed') return
    url.searchParams.delete('login')
    window.history.replaceState(window.history.state, '', url)
    setNotice(FAILED)
    onFail()
  }, [onFail])
  const clear = useCallback(() => setNotice(''), [])
  return [notice, clear]
}
