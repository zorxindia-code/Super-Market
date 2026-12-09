'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, TriangleAlert, X } from 'lucide-react'
import { LOW_STOCK } from '../data/products.js'

const left = (p) => (p.stock === 0 ? `${p.name} (out)` : `${p.name} (${p.stock} left)`)

/**
 * Banner over every admin page while any product has LOW_STOCK units or fewer: how many are low or
 * out, the emptiest ones, and a link to restock. Hidden with × until the numbers change.
 */
export default function StockAlert({ stock }) {
  const key = `${stock.low}/${stock.out}`
  const [hidden, setHidden] = useState(null)
  const show = stock.low + stock.out > 0 && hidden !== key
  const parts = [stock.out && `${stock.out} out of stock`, stock.low && `${stock.low} running low`].filter(Boolean)
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <div className={`mb-6 flex items-start gap-3 rounded-2xl px-4 py-3 ring-1 sm:items-center ${stock.out ? 'bg-red-50 text-red-800 ring-red-200' : 'bg-amber-50 text-amber-900 ring-amber-200'}`}>
            <TriangleAlert size={20} className="mt-0.5 shrink-0 sm:mt-0" />
            <p className="min-w-0 flex-1 text-sm">
              <b>Stock alert: {parts.join(', ')}</b> <span className="opacity-75">({LOW_STOCK} units or fewer)</span>
              <span className="block truncate opacity-75">{stock.items.map(left).join(' · ')}</span>
            </p>
            <Link href="/admin/products" className="hidden shrink-0 items-center gap-1 rounded-lg bg-white/70 px-3 py-1.5 text-sm font-semibold hover:bg-white sm:inline-flex">
              Restock <ArrowRight size={14} />
            </Link>
            <button onClick={() => setHidden(key)} aria-label="Hide stock alert" className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-white/70"><X size={16} /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
