import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Search } from 'lucide-react'
import Container from '../components/Container.jsx'
import Reveal from '../components/Reveal.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { SkeletonGrid } from '../components/ProductSkeleton.jsx'
import ProductsBanner from '../sections/products/ProductsBanner.jsx'
import { useImagesReady } from '../hooks/useImagesReady.js'
import { CATEGORIES, PRODUCTS } from '../data/products.js'
import { img } from '../data/images.js'

const FILTERS = ['All', ...CATEGORIES.map((c) => c.name)]
const PAGE = 12

export default function Products() {
  const [params, setParams] = useSearchParams()
  const category = FILTERS.includes(params.get('category')) ? params.get('category') : 'All'
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)

  const list = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => (category === 'All' || p.category === category) && p.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [category, query],
  )
  const shown = list.slice(0, limit)
  // Shimmer cards until this category's photos have loaded
  const ready = useImagesReady(shown.map((p) => img(p.image, 400, 400)), category)

  const pick = (c) => {
    setParams(c === 'All' ? {} : { category: c }, { replace: true })
    setLimit(PAGE)
  }

  return (
    <>
      <ProductsBanner category={category} />

      <section className="bg-paper py-12 md:py-16 lg:py-20">
        <Container>
          <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div data-lenis-prevent className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              {FILTERS.map((c) => (
                <button
                  key={c}
                  onClick={() => pick(c)}
                  className={`relative shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm transition md:text-base ${category === c ? 'text-white' : 'bg-white text-ink/70 hover:text-forest'}`}
                >
                  {category === c && <motion.span layoutId="shop-pill" className="absolute inset-0 rounded-md bg-forest" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="relative">{c}</span>
                </button>
              ))}
            </div>
            <label className="relative lg:w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
                className="w-full rounded-md border border-sage bg-white py-2.5 pl-9 pr-4 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/15"
              />
            </label>
          </Reveal>

          <p className="mt-6 text-sm text-ink/55">Showing {shown.length} of {list.length} products</p>

          {!ready ? (
            <SkeletonGrid count={Math.min(shown.length, PAGE) || 8} className="mt-4" />
          ) : (
            <motion.div layout className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {shown.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {list.length === 0 && <p className="py-16 text-center text-ink/60">No products match “{query}”.</p>}
          {list.length > limit && (
            <div className="mt-10 text-center">
              <button onClick={() => setLimit((l) => l + PAGE)} className="btn border border-forest text-forest hover:bg-forest hover:text-white">
                Load more ({list.length - limit} left)
              </button>
            </div>
          )}
        </Container>
      </section>
    </>
  )
}
