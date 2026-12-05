'use server'

import { redirect } from 'next/navigation'
import { prisma } from '../db.js'
import { DUMMY_HASH, verifyPassword } from '../../../prisma/password.mjs'
import { endSession, startSession } from '../session.js'
import { clearFails, clientIp, isLimited, recordFail } from '../rateLimit.js'
import { loginSchema } from '../validation.js'

/** Server Action for the login form (useActionState). Returns { error } or redirects to the dashboard. */
export async function login(_prev, formData) {
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') })
  if (!parsed.success) return { error: 'Enter a valid email and password' }
  const { email, password } = parsed.data

  // Slows down password guessing: 5 failures per 15 minutes, per IP and per email
  const keys = [`ip:${await clientIp()}`, `email:${email}`]
  if (isLimited(keys)) return { error: 'Too many attempts. Try again in 15 minutes.' }

  const admin = await prisma.admin.findUnique({ where: { email } })
  const ok = await verifyPassword(password, admin?.passwordHash ?? DUMMY_HASH)
  if (!admin || !ok) {
    recordFail(keys)
    // Same message either way: never reveal whether the email exists
    return { error: 'Wrong email or password', email }
  }

  clearFails(keys)
  await startSession(admin)
  redirect('/admin')
}

export async function logout() {
  await endSession()
  redirect('/admin/login')
}
