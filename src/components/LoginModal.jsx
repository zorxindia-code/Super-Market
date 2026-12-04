import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useLockScroll } from '../hooks/useLockScroll.js'

const field = 'w-full rounded-md border border-sage px-4 py-3 text-base outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15'

export default function LoginModal({ open, onClose }) {
  const [mode, setMode] = useState('login')
  useLockScroll(open, onClose)

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[80] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm">
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={mode === 'login' ? 'Login' : 'Register'}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="leaf relative max-h-[90svh] w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl sm:p-8"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full hover:bg-lime-light"><X size={20} /></button>
            <p className="font-script text-3xl text-forest">Fresh &amp; Best</p>
            <h2 className="mt-1 font-display text-3xl">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>

            <div className="mt-6 grid grid-cols-2 rounded-md bg-lime-light p-1">
              {['login', 'register'].map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`relative py-2 text-base ${mode === m ? 'text-white' : 'text-forest'}`}>
                  {mode === m && <motion.span layoutId="login-pill" className="absolute inset-0 rounded bg-forest" />}
                  <span className="relative">{m === 'login' ? 'Login' : 'Register'}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: mode === 'login' ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                onSubmit={(e) => e.preventDefault()}
                className="mt-6 space-y-4"
              >
                {mode === 'register' && <input required placeholder="Full name" aria-label="Full name" className={field} />}
                <input required type="email" placeholder="Email address" aria-label="Email address" className={field} />
                <input required type="password" placeholder="Password" aria-label="Password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className={field} />
                <button type="submit" className="btn w-full justify-center bg-forest text-white hover:bg-forest-dark">
                  {mode === 'login' ? 'Login' : 'Create Account'}
                </button>
              </motion.form>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
