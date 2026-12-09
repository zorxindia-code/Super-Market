import { useState } from 'react'
import { motion } from 'motion/react'
import { LoaderCircle } from 'lucide-react'
import { register, signIn } from '../../server/actions/account.js'
import { callAction } from '../../lib/callAction.js'

const field = 'w-full rounded-md border px-4 py-3 text-base outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15'

function Input({ name, error, ...props }) {
  return (
    <label className="block">
      <input name={name} aria-invalid={!!error} className={`${field} ${error ? 'border-red-300' : 'border-sage'}`} {...props} />
      {error && <span className="mt-1 block text-left text-xs text-red-600">{error}</span>}
    </label>
  )
}

/** The login or register form. On success the server has set the login cookie; onDone(account) follows. */
export default function AuthForm({ mode, onDone, onSwitch }) {
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})
  const isLogin = mode === 'login'

  const submit = async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    const res = await callAction(isLogin ? signIn : register, data)
    setBusy(false)
    if (res?.account) return onDone(res.account)
    setErrors({ ...res?.fields, form: res?.error || 'Something went wrong. Please try again.' })
  }

  return (
    <motion.form
      key={mode}
      initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      onSubmit={submit}
      onChange={() => errors.form && setErrors({})}
      noValidate
      className="mt-6 space-y-4"
    >
      {!isLogin && <Input name="name" required maxLength={80} autoComplete="name" placeholder="Full name" aria-label="Full name" error={errors.name} />}
      <Input name="email" required type="email" maxLength={120} autoComplete="email" placeholder="Email address" aria-label="Email address" error={errors.email} />
      <Input
        name="password"
        required
        type="password"
        maxLength={128}
        placeholder={isLogin ? 'Password' : 'Password (8+ characters)'}
        aria-label="Password"
        autoComplete={isLogin ? 'current-password' : 'new-password'}
        error={errors.password}
      />
      {errors.form && (
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.form}
          {errors.email === 'This email is already registered' && (
            <button type="button" onClick={onSwitch} className="ml-1 font-semibold underline">Log in</button>
          )}
        </p>
      )}
      <button type="submit" disabled={busy} className="btn w-full justify-center bg-forest text-white hover:bg-forest-dark disabled:opacity-60">
        {busy && <LoaderCircle size={17} className="animate-spin" />} {isLogin ? 'Login' : 'Create Account'}
      </button>
    </motion.form>
  )
}
