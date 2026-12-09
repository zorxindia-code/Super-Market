// Lets any part of the page ask for the login popup (it lives in the navbar), e.g. the cart's
// Checkout button when nobody is logged in.
const listeners = new Set()

/** Opens the login popup with a reason shown above the forms; it closes by itself once logged in. */
export const askLogin = (reason) => listeners.forEach((fn) => fn(reason))

/** For the navbar: fn(reason) on every askLogin. Returns an unsubscribe function. */
export function onLoginAsked(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
