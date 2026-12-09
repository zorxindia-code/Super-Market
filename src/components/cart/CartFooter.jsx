import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { formatPrice } from '../../data/products.js'
import { deliveryFee } from '../../data/delivery.js'
import { useDelivery } from '../../hooks/useDelivery.js'

/** Totals under the cart list, with the free-delivery progress bar (when the admin has a free-delivery amount). */
export default function CartFooter({ subtotal, onCheckout }) {
  const rule = useDelivery()
  const delivery = deliveryFee(subtotal, rule)
  const freeFrom = rule.fee > 0 ? rule.freeFrom : null // nothing to unlock when delivery is always free
  const progress = freeFrom ? Math.min(subtotal / freeFrom, 1) : 1
  return (
    <footer className="border-t border-lime-light bg-paper px-6 py-5">
      {freeFrom != null && (
        <>
          <p className="text-sm text-ink/70">
            {progress < 1 ? <>Add <b>{formatPrice(freeFrom - subtotal)}</b> more for free delivery</> : <b className="text-forest">You’ve unlocked free delivery!</b>}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sage">
            <motion.div className="h-full rounded-full bg-forest" animate={{ width: `${progress * 100}%` }} />
          </div>
        </>
      )}
      <dl className={`${freeFrom != null ? 'mt-4' : ''} space-y-1.5 text-base`}>
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
        <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery ? formatPrice(delivery) : 'Free'}</dd></div>
        <div className="flex justify-between border-t border-sage pt-2 text-lg font-semibold text-forest"><dt>Total</dt><dd>{formatPrice(subtotal + delivery)}</dd></div>
      </dl>
      <button onClick={onCheckout} className="btn mt-4 w-full justify-center bg-forest text-white hover:bg-forest-dark">Checkout <ArrowRight size={15} /></button>
    </footer>
  )
}
