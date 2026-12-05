// Add-to-cart animation: a copy of the product photo flies in an arc into the navbar cart,
// which then gives a little bounce (CartButton listens for 'cart:landed').

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const bounce = () => window.dispatchEvent(new Event('cart:landed'))

/** Fly `from` (an <img>) to the cart icon, then run `onLand` (e.g. add to cart) so the count changes as it arrives. */
export function flyToCart(from, onLand = () => {}) {
  let done = false
  const landed = () => {
    if (done) return
    done = true
    onLand()
    bounce()
  }
  const cart = document.querySelector('[data-cart-icon]')
  if (!from || !cart || reduced()) return landed()

  const a = from.getBoundingClientRect()
  const b = cart.getBoundingClientRect()
  const size = Math.min(a.width, 110)
  const dot = from.cloneNode()
  dot.removeAttribute('loading')
  dot.alt = ''
  dot.className = '' // drop the card's hover / fade classes
  Object.assign(dot.style, {
    position: 'fixed',
    left: `${a.left + (a.width - size) / 2}px`,
    top: `${a.top + (a.height - size) / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    margin: '0',
    borderRadius: '9999px',
    objectFit: 'cover',
    zIndex: '90',
    pointerEvents: 'none',
    boxShadow: '0 12px 30px rgb(30 60 30 / 0.35)',
  })
  document.body.appendChild(dot)

  // Travel from the photo's centre to the icon's centre; lift above both on the way (the arc)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  const lift = Math.min(0, dy) - 120
  const end = 22 / size
  const run = dot.animate(
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0 },
      { transform: `translate(${dx * 0.35}px, ${lift * 0.6}px) scale(0.8)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx * 0.75}px, ${lift * 0.6 + (dy - lift * 0.6) * 0.45}px) scale(0.5)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.4, offset: 1 },
    ],
    { duration: 850, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
  )
  const finish = () => {
    dot.remove()
    landed()
  }
  run.onfinish = finish
  setTimeout(finish, 1100) // backup: a hidden tab can pause the animation, but the item must still be added
}
