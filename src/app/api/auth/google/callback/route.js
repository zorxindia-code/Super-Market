import { redirect } from 'next/navigation'
import { googleProfile, safeBack } from '../../../../../server/googleAuth.js'
import { takeGoogleLogin } from '../../../../../server/googleCookie.js'
import { googleAccount } from '../../../../../server/accounts.js'
import { startAccountSession } from '../../../../../server/accountSession.js'

// GET /api/auth/google/callback?code=&state= : Google sends the shopper back here after they pick an account
export async function GET(request) {
  const params = request.nextUrl.searchParams
  const login = await takeGoogleLogin()
  const back = safeBack(login?.back)
  let result = 'ok'
  if (params.get('error')) result = params.get('error') === 'access_denied' ? 'cancelled' : 'failed'
  else if (!login || !params.get('code') || params.get('state') !== login.state) result = 'failed'
  else {
    try {
      const { account } = await googleAccount(await googleProfile(params.get('code'), login))
      await startAccountSession(account)
    } catch (e) {
      console.error('[google login]', e?.message)
      result = 'failed'
    }
  }
  // Back where the login started; on failure the page reopens the login popup with a message
  redirect(result === 'failed' ? `${back}${back.includes('?') ? '&' : '?'}login=google-failed` : back)
}
