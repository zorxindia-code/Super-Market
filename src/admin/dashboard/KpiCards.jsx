import { motion } from 'motion/react'
import { Boxes, ReceiptText, ShoppingBag, Wallet } from 'lucide-react'
import { formatPrice } from '../../data/products.js'

const num = new Intl.NumberFormat('en-AE')

/** The four headline numbers: sales (delivered orders + counter) over the last 30 days, and what is on the shelves now. */
export default function KpiCards({ sales, stock }) {
  const cards = [
    { label: 'Revenue · 30 days', value: formatPrice(sales.revenue), sub: `${formatPrice(sales.today)} today`, icon: Wallet, tone: 'bg-lime-light text-forest' },
    { label: 'Sales · 30 days', value: num.format(sales.orders), sub: `${num.format(sales.itemsSold)} items sold`, icon: ShoppingBag, tone: 'bg-sage/60 text-forest-dark' },
    { label: 'Average sale', value: formatPrice(sales.avgOrder), sub: 'per sale, last 30 days', icon: ReceiptText, tone: 'bg-citrus/40 text-forest-dark' },
    {
      label: 'Units in stock',
      value: num.format(stock.units),
      sub: stock.lowCount ? `${stock.lowCount} running low · ${stock.soldOut} sold out` : 'All products well stocked',
      warn: stock.lowCount > 0,
      icon: Boxes,
      tone: 'bg-amber-100 text-amber-700',
    },
  ]
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {cards.map(({ label, value, sub, warn, icon: Icon, tone }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)]"
        >
          <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={22} /></span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-medium text-ink/55">{label}</span>
            <span className="block truncate font-display text-xl font-bold text-forest-dark sm:text-2xl">{value}</span>
            <span className={`block truncate text-xs ${warn ? 'font-semibold text-amber-700' : 'text-ink/50'}`}>{sub}</span>
          </span>
        </motion.div>
      ))}
    </div>
  )
}
