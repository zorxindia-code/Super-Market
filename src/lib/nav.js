// Lets plain helper functions (not just components) change the route.
let navigateFn = null

export const setNavigate = (fn) => {
  navigateFn = fn
}

export const navigate = (to) => {
  if (navigateFn) navigateFn(to)
  else window.location.assign(to)
}

export const isHome = () => window.location.pathname === '/'
