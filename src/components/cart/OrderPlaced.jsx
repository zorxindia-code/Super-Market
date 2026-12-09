import { motion } from 'motion/react'
import { ArrowRight, CircleCheck, ReceiptText } from 'lucide-react'
import { formatPrice } from '../../data/products.js'

/** Shown in the cart once the order went through. */
export default function OrderPlaced({ order, onDone, onTrack }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}><CircleCheck size={64} strokeWidth={1.3} className="text-lime" /></motion.div>
      <p className="mt-4 font-display text-xl text-forest">Order #{order.id} placed!</p>
      <p className="mt-1 text-base text-ink/60">Pay {formatPrice(order.total)} on delivery. We’ll call you to confirm.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={onTrack} className="btn bg-forest text-white"><ReceiptText size={15} /> Track order</button>
        <button onClick={onDone} className="btn border border-forest text-forest hover:bg-lime-light">Keep Shopping <ArrowRight size={15} /></button>
      </div>
    </div>
  )
}
