import { useEffect } from 'react'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'

/** Navbar cart icon with a bouncing item count. Wobbles when a product lands in it (lib/flyToCart.js). */
export default function CartButton() {
  const { count, open } = useCart()
  const [scope, animate] = useAnimate()

  useEffect(() => {
    const wobble = () => {
      if (!scope.current) return
      animate(scope.current, { scale: [1, 1.35, 0.9, 1.1, 1], rotate: [0, -14, 10, -4, 0] }, { duration: 0.6, ease: 'easeOut' })
    }
    window.addEventListener('cart:landed', wobble)
    return () => window.removeEventListener('cart:landed', wobble)
  }, [scope, animate])

  return (
    <button
      onClick={open}
      aria-label={`Open cart, ${count} items`}
      className="relative grid size-10 place-items-center rounded-full text-forest transition hover:bg-lime-light"
    >
      <span ref={scope} data-cart-icon className="grid place-items-center">
        <ShoppingBag size={20} />
      </span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-citrus px-1 text-[10px] font-bold text-ink"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}
