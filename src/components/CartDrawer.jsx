import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Minus, Plus, ShoppingBasket, Trash2, X } from 'lucide-react'
import CartFooter from './cart/CartFooter.jsx'
import CheckoutForm from './cart/CheckoutForm.jsx'
import OrderPlaced from './cart/OrderPlaced.jsx'
import { useCheckoutGate } from './cart/useCheckoutGate.js'
import { refreshDelivery } from '../hooks/useDelivery.js'
import { ordersChanged } from '../hooks/useMyOrders.js'
import { useCart } from '../context/CartContext.jsx'
import { useLockScroll } from '../hooks/useLockScroll.js'
import { formatPrice } from '../data/products.js'
import { img } from '../data/images.js'
import { navigate } from '../lib/nav.js'

export default function CartDrawer() {
  const { items, setQty, remove, clear, subtotal, count, isOpen, close: closeCart } = useCart()
  const [step, setStep] = useState('cart') // 'cart' | 'checkout' | { id, total } once placed
  // Checkout needs a login: logged out, it opens the login popup and carries on afterwards
  const gate = useCheckoutGate(useCallback(() => setStep('checkout'), []))
  const close = () => {
    closeCart()
    gate.cancel()
    if (step !== 'checkout') setStep('cart')
  }
  // The admin may have changed the delivery charge since the page loaded
  useEffect(() => {
    if (isOpen) refreshDelivery()
  }, [isOpen])
  useLockScroll(isOpen, close)
  const placed = (order) => {
    clear()
    setStep(order)
    ordersChanged() // My Orders, if it is the page underneath, shows the new one
  }

  const shop = () => {
    close()
    navigate('/products') // the full product page, from wherever the cart was opened
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-sm" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-lime-light px-6 py-5">
              <h2 className="font-display text-2xl text-forest">{step === 'checkout' ? 'Checkout' : `Your Cart (${count})`}</h2>
              <button onClick={close} aria-label="Close cart" className="grid size-9 place-items-center rounded-full hover:bg-lime-light"><X size={20} /></button>
            </header>

            {typeof step === 'object' ? (
              <OrderPlaced order={step} onDone={close} onTrack={() => (close(), navigate('/orders'))} />
            ) : step === 'checkout' && items.length > 0 ? (
              <CheckoutForm items={items} subtotal={subtotal} onBack={() => setStep('cart')} onPlaced={placed} />
            ) : items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.2 }}>
                  <ShoppingBasket size={64} strokeWidth={1.3} className="text-lime" />
                </motion.div>
                <p className="mt-4 font-display text-xl text-forest">Your cart is empty</p>
                <p className="mt-1 text-base text-ink/60">Fill it up with something fresh.</p>
                <button onClick={shop} className="btn mt-6 bg-forest text-white">Start Shopping <ArrowRight size={15} /></button>
              </div>
            ) : (
              <>
                <ul data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
                  <AnimatePresence initial={false}>
                    {items.map((i, idx) => (
                      <motion.li
                        key={i.id}
                        layout
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0, transition: { delay: idx * 0.04 } }}
                        exit={{ opacity: 0, x: 80 }}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-lime-light p-3 transition hover:border-sage hover:shadow-sm"
                      >
                        <img src={img(i.image, 120, 120)} alt={i.name} className="size-16 rounded-md object-cover" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-medium">{i.name}</p>
                          <p className="text-sm text-ink/50">{i.unit}</p>
                          <div className="mt-1.5 inline-flex items-center rounded-md border border-sage">
                            <button onClick={() => setQty(i.id, i.qty - 1)} aria-label="Decrease" className="grid size-7 place-items-center text-forest"><Minus size={13} /></button>
                            <span className="w-6 text-center text-base">{i.qty}</span>
                            <button onClick={() => setQty(i.id, i.qty + 1)} disabled={i.qty >= (i.stock ?? Infinity)} aria-label="Increase" title={i.qty >= (i.stock ?? Infinity) ? `Only ${i.stock} in stock` : undefined} className="grid size-7 place-items-center text-forest disabled:opacity-30"><Plus size={13} /></button>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-semibold text-forest">{formatPrice(i.qty * i.price)}</p>
                          <button onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`} className="mt-2 text-ink/40 hover:text-red-600"><Trash2 size={16} /></button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <CartFooter subtotal={subtotal} onCheckout={gate.checkout} />
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
