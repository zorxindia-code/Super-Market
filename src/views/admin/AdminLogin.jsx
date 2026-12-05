'use client'

import { useActionState, useState } from 'react'
import { motion } from 'motion/react'
import { Eye, EyeOff, LoaderCircle, Lock, Mail, ShieldCheck } from 'lucide-react'
import Logo from '../../components/Logo.jsx'
import { login } from '../../server/actions/auth.js'
import { callAction } from '../../lib/callAction.js'

const safeLogin = (prev, formData) => callAction(login, prev, formData)
import { img } from '../../data/images.js'

const input =
  'w-full rounded-xl border border-sage bg-white py-3 pl-11 pr-4 text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10'

/** The login form posts straight to the login Server Action; on success the server redirects to /admin. */
export default function AdminLogin() {
  const [state, action, busy] = useActionState(safeLogin, null)
  const [email, setEmail] = useState('')
  const [show, setShow] = useState(false)
  const error = state?.error

  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-2">
      {/* Photo side (desktop) */}
      <div className="relative hidden overflow-hidden bg-forest-dark lg:block">
        <img src={img('1542838132-92c53300491e', 1200, 1400)} alt="" className="absolute inset-0 size-full object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest-dark/60 to-transparent" />
        <div className="absolute inset-x-12 bottom-14 text-white">
          <p className="font-display text-4xl font-bold leading-tight xl:text-5xl">Manage your store <span className="text-citrus">in one place.</span></p>
          <p className="mt-4 max-w-md text-white/75">Add new products, update prices and photos, and keep the shelves fresh.</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <motion.form
          action={action}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md rounded-3xl bg-white p-6 shadow-[0_30px_70px_-30px_rgb(47_81_41/0.45)] sm:p-10"
        >
          <div className="flex justify-center"><Logo /></div>
          <h1 className="mt-8 font-display text-2xl font-bold text-forest-dark sm:text-3xl">Admin sign in</h1>
          <p className="mt-1 text-sm text-ink/60">Only store administrators can access the dashboard.</p>

          <label className="mt-7 block text-sm font-medium text-ink/80" htmlFor="email">Email</label>
          <div className="relative mt-1.5">
            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input id="email" name="email" type="email" autoComplete="username" required maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>

          <label className="mt-5 block text-sm font-medium text-ink/80" htmlFor="password">Password</label>
          <div className="relative mt-1.5">
            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required maxLength={200} className={`${input} pr-12`} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink/50 hover:bg-paper hover:text-forest">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button disabled={busy} className="btn mt-7 w-full justify-center rounded-xl bg-forest-dark py-3.5 font-semibold text-white hover:bg-forest disabled:opacity-60">
            {busy ? <LoaderCircle size={18} className="animate-spin" /> : <ShieldCheck size={18} />} {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="mt-5 text-center text-xs text-ink/45">Sessions end automatically after 2 hours.</p>
        </motion.form>
      </div>
    </div>
  )
}
