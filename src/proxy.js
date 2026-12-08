import { NextResponse } from 'next/server'

/**
 * Quick first check for /admin: no session cookie means straight to the login page, before any
 * rendering. The real check (signature, expiry, admin still exists) happens on the server page
 * and in every Server Action, so this is only a fast path, not the security boundary.
 */
export function proxy(request) {
  // Page loads only: Server Action calls (POST) must reach the action, which answers "log in again" itself
  if (request.method === 'GET' && !request.cookies.has('fb_admin')) {
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }
  return NextResponse.next()
}

export const config = { matcher: ['/admin', '/admin/products', '/admin/orders', '/admin/sales', '/admin/purchases', '/admin/offers', '/admin/database'] }
