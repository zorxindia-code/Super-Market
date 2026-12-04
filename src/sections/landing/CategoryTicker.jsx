import { Leaf } from 'lucide-react'
import { showCategory } from '../../lib/shopFilter.js'

const items = [
  ['Fresh Fruits', 'Fruits'],
  ['Green Vegetables', 'Vegetables'],
  ['Dairy & Eggs', 'Dairy & Eggs'],
  ['Meat & Fish', 'Meat & Fish'],
  ['Daily Bakery', 'Bakery'],
  ['Rice & Staples', 'Staples'],
  ['Snacks & Drinks', 'Snacks & Drinks'],
  ['Home Care', 'Home & Care'],
]

/** Endless scrolling strip of categories under the hero. Keeps moving on hover; each item opens that category. */
export default function CategoryTicker() {
  const row = [...items, ...items]
  return (
    <div className="overflow-hidden border-y border-forest/10 bg-lime-light py-3 md:py-4">
      <div className="flex w-max animate-[ticker_35s_linear_infinite] gap-6 md:gap-10">
        {row.map(([label, cat], i) => (
          <button
            key={i}
            onClick={() => showCategory(cat)}
            tabIndex={i < items.length ? 0 : -1}
            aria-hidden={i >= items.length}
            className="flex items-center gap-6 whitespace-nowrap text-base font-bold sm:text-lg md:gap-10 md:text-2xl text-forest transition hover:text-lime md:text-2xl"
          >
            {label}
            <Leaf size={20} className="fill-lime text-lime" />
          </button>
        ))}
      </div>
    </div>
  )
}
