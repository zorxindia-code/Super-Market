import { redirect } from 'next/navigation'
import { googleAuthUrl, randomToken, safeBack } from '../../../../server/googleAuth.js'
import { saveGoogleLogin } from '../../../../server/googleCookie.js'

// GET /api/auth/google?back=/products : "Continue with Google" starts here and goes on to Google
export async function GET(request) {
  const login = { state: randomToken(), nonce: randomToken(), verifier: randomToken(), back: safeBack(request.nextUrl.searchParams.get('back')) }
  await saveGoogleLogin(login)
  redirect(googleAuthUrl(login))
}
