import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LogOut, UserRound, X } from 'lucide-react'
import { useLockScroll } from '../hooks/useLockScroll.js'
import { signOut } from '../server/actions/account.js'
import { refreshAccount, setAccount, useAccount } from '../hooks/useAccount.js'
import { callAction } from '../lib/callAction.js'
import AuthForm from './account/AuthForm.jsx'
import GoogleButton from './account/GoogleButton.jsx'

/** Shown instead of the forms once logged in. */
function Account({ account, onSignOut }) {
  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-3 rounded-md bg-lime-light p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-forest text-white"><UserRound size={20} /></span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-forest-dark">{account.name}</span>
          <span className="block truncate text-sm text-ink/60">{account.email}</span>
        </span>
      </div>
      <button onClick={onSignOut} className="btn w-full justify-center border border-forest text-forest hover:bg-forest hover:text-white">
        <LogOut size={17} /> Log out
      </button>
    </div>
  )
}

/**
 * Login / register popup; when someone is logged in it shows their account and a log-out button.
 * notice: a message to show above the forms (e.g. a Google login that failed).
 * closeOnLogin: close by itself once someone logs in (when it was opened to continue something, like checkout).
 */
export default function LoginModal({ open, onClose, notice, closeOnLogin }) {
  const [mode, setMode] = useState('login')
  const account = useAccount() // shared with the navbar, which shows the name
  useLockScroll(open, onClose)

  // Check again on opening (e.g. logged out in another tab)
  useEffect(() => {
    if (open) refreshAccount()
  }, [open])
  useEffect(() => {
    if (open && closeOnLogin && account) onClose()
  }, [open, closeOnLogin, account, onClose])

  const out = async () => {
    await callAction(signOut)
    setAccount(null)
    setMode('login')
  }
  const title = account ? `Hi, ${account.name.split(' ')[0]}` : mode === 'login' ? 'Welcome back' : 'Create your account'

  return (
    <AnimatePresence>
      {open && (
        // No onClick on the backdrop: a click outside must not throw away a half-filled form. The × closes it (and Esc).
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={account ? 'Your account' : mode === 'login' ? 'Login' : 'Register'}
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="leaf relative max-h-[90svh] w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl sm:p-8"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full hover:bg-lime-light"><X size={20} /></button>
            <p className="font-script text-3xl text-forest">Fresh &amp; Best</p>
            <h2 className="mt-1 font-display text-3xl">{title}</h2>

            {account ? (
              <Account account={account} onSignOut={out} />
            ) : (
              <>
                {notice && <p role="alert" className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{notice}</p>}
                <div className="mt-6 grid grid-cols-2 rounded-md bg-lime-light p-1">
                  {['login', 'register'].map((m) => (
                    <button key={m} onClick={() => setMode(m)} className={`relative py-2 text-base ${mode === m ? 'text-white' : 'text-forest'}`}>
                      {mode === m && <motion.span layoutId="login-pill" className="absolute inset-0 rounded bg-forest" />}
                      <span className="relative">{m === 'login' ? 'Login' : 'Register'}</span>
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  <AuthForm key={mode} mode={mode} onDone={setAccount} onSwitch={() => setMode('login')} />
                </AnimatePresence>
                <GoogleButton />
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
