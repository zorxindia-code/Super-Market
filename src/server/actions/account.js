'use server'

import { checkAccount, registerAccount } from '../accounts.js'
import { endAccountSession, getAccount, startAccountSession } from '../accountSession.js'
import { clearFails, clientIp, isLimited, recordFail } from '../rateLimit.js'
import { safely } from '../safe.js'

const SLOW_DOWN = { error: 'Too many attempts. Please try again in 15 minutes.' }

/** Register: { name, email, password } → { account } (and logged in) or { error, fields }. */
export async function register(input) {
  return safely('register', async () => {
    // Each device may make a few accounts per 15 minutes (the login-attempt counter, "signup:" key)
    const keys = [`signup:${await clientIp()}`]
    if (await isLimited(keys)) return SLOW_DOWN
    const res = await registerAccount(input)
    if (res.account) {
      await recordFail(keys)
      await startAccountSession(res.account)
    }
    return res
  })
}

/** Log in: { email, password } → { account } or { error }. 5 wrong tries per 15 minutes per IP and email. */
export async function signIn(input) {
  return safely('signIn', async () => {
    const email = String(input?.email ?? '').trim().toLowerCase()
    const keys = [`shop-ip:${await clientIp()}`, `shop-email:${email}`]
    if (await isLimited(keys)) return SLOW_DOWN
    const res = await checkAccount(input)
    if (!res.account) {
      if (!res.fields) await recordFail(keys) // a real wrong guess, not an empty field
      return res
    }
    await clearFails(keys)
    await startAccountSession(res.account)
    return res
  })
}

export async function signOut() {
  return safely('signOut', async () => {
    await endAccountSession()
    return { ok: true }
  })
}

/** Who is logged in on this device: { account } (null when nobody). */
export async function whoAmI() {
  return safely('whoAmI', async () => ({ account: await getAccount() }))
}
