import { motion } from 'motion/react'
import { Boxes, LayoutGrid, Percent, Star } from 'lucide-react'

/** Four headline numbers about the catalogue (computed on the server). */
export default function StatCards({ stats }) {
  const cards = [
    { label: 'Products', value: stats.products, icon: Boxes, tone: 'bg-lime-light text-forest' },
    { label: 'Categories', value: stats.categories, icon: LayoutGrid, tone: 'bg-sage/60 text-forest-dark' },
    { label: 'Featured', value: stats.featured, icon: Star, tone: 'bg-amber-100 text-amber-700' },
    { label: 'Avg. discount', value: `${stats.avgOff}%`, icon: Percent, tone: 'bg-citrus/40 text-forest-dark' },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tone }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center gap-2.5 rounded-2xl bg-white p-3.5 shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)] sm:gap-4 sm:p-5"
        >
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-12 ${tone}`}><Icon size={18} /></span>
          <span className="min-w-0">
            <span className="block font-display text-lg font-bold text-forest-dark sm:text-2xl">{value}</span>
            {/* Wraps rather than truncates: "Categories" would read "Catego…" on a narrow phone */}
            <span className="block text-xs leading-tight text-ink/55 sm:text-sm">{label}</span>
          </span>
        </motion.div>
      ))}
    </div>
  )
}
