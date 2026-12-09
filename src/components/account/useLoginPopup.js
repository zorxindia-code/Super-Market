import { useCallback, useEffect, useState } from 'react'
import { onLoginAsked } from '../../hooks/loginPrompt.js'
import { useGoogleReturn } from './useGoogleReturn.js'

/**
 * The navbar's login popup: open/closed, plus the message above its forms. It opens from the
 * account button, from askLogin() (e.g. Checkout while logged out: then it closes once logged in)
 * and after a failed Google login.
 */
export function useLoginPopup() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const show = useCallback(() => setOpen(true), [])
  const [googleNotice, clearGoogleNotice] = useGoogleReturn(show)

  useEffect(
    () =>
      onLoginAsked((why) => {
        setReason(why || '')
        setOpen(true)
      }),
    [],
  )

  const close = useCallback(() => {
    setOpen(false)
    setReason('')
    clearGoogleNotice()
  }, [clearGoogleNotice])

  return { open, show, close, notice: googleNotice || reason, closeOnLogin: !!reason }
}
