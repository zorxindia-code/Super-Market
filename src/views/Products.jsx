'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BadgePercent, LoaderCircle, Search } from 'lucide-react'
import Container from '../components/Container.jsx'
import Reveal from '../components/Reveal.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductDetail from '../components/product/ProductDetail.jsx'
import { SkeletonGrid } from '../components/ProductSkeleton.jsx'
import ProductsBanner from '../sections/products/ProductsBanner.jsx'
import { useImagesReady } from '../hooks/useImagesReady.js'
import { img } from '../data/images.js'
import { useProductSearch } from '../hooks/useProductSearch.js'
import { OFFERS } from '../lib/offerPrice.js'

const PAGE = 12

/**
 * The shop. The first page of products is rendered on the server; after that, search, category
 * and "load more" ask the backend (debounced + abortable), and the list refreshes by itself when
 * the database changes.
 */
export default function Products({ initial, initialCategory, categories }) {
  const FILTERS = ['All', OFFERS, ...categories] // categories from the database, so ones the admin adds show up here
  const [category, setCategory] = useState(FILTERS.includes(initialCategory) ? initialCategory : 'All')
  const [query, setQuery] = useState('')
  const { items, total, loading, searching, error, loadMore, reload } = useProductSearch({ query, category, pageSize: PAGE, initial })
  const [open, setOpen] = useState(null) // product shown in the popup
  const related = open ? items.filter((p) => p.category === open.category && p.id !== open.id) : []

  // Shimmer cards until this page's photos have loaded
  const imagesReady = useImagesReady(items.map((p) => img(p.image, 400, 400)), category)
  const ready = imagesReady && !(loading && items.length === 0)

  const pick = (c) => {
    // Address bar only (no page reload); the hook fetches this category's products
    setCategory(c)
    window.history.replaceState(null, '', c === 'All' ? '/products' : `/products?category=${encodeURIComponent(c)}`)
  }

  return (
    <>
      <ProductsBanner category={category} />

      <section className="bg-paper py-12 md:py-16 lg:py-20">
        <Container wide>
          <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div data-lenis-prevent className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              {FILTERS.map((c) => (
                <button
                  key={c}
                  onClick={() => pick(c)}
                  className={`relative shrink-0 whitespace-nowrap rounded-md px-4 py-2 text-sm transition md:text-base ${category === c ? 'text-white' : c === OFFERS ? 'bg-citrus/30 font-semibold text-forest-dark hover:bg-citrus/50' : 'bg-white text-ink/70 hover:text-forest'}`}
                >
                  {category === c && <motion.span layoutId="shop-pill" className="absolute inset-0 rounded-md bg-forest" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="relative flex items-center gap-1.5">{c === OFFERS && <BadgePercent size={16} />}{c}</span>
                </button>
              ))}
            </div>
            <label className="relative lg:w-72">
              {searching ? (
                <LoaderCircle size={16} className="absolute left-3 top-1/2 -translate-y-1/2 animate-spin text-forest" aria-label="Searching" />
              ) : (
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
              )}
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
                className="w-full rounded-md border border-sage bg-white py-2.5 pl-9 pr-4 text-base outline-none focus:border-forest focus:ring-2 focus:ring-forest/15"
              />
            </label>
          </Reveal>

          <p className="mt-6 text-sm text-ink/55" aria-live="polite">Showing {items.length} of {total} products</p>

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
              {error} <button onClick={reload} className="ml-1 font-semibold underline">Try again</button>
            </p>
          )}

          {!ready ? (
            <SkeletonGrid count={Math.min(items.length, PAGE) || 8} className="mt-4" />
          ) : (
            <motion.div layout className={`mt-4 grid grid-cols-2 gap-3 transition-opacity sm:gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 ${searching ? 'opacity-60' : ''}`}>
              <AnimatePresence mode="popLayout">
                {items.map((p) => (
                  <ProductCard key={p.id} product={p} onOpen={setOpen} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {ready && !searching && !error && total === 0 && (
            <p className="py-16 text-center text-ink/60">{query.trim() ? <>No products match “{query.trim()}”.</> : category === OFFERS ? 'No offers running today. Check back soon!' : 'No products here yet.'}</p>
          )}
          {total > items.length && (
            <div className="mt-10 text-center">
              <button onClick={loadMore} disabled={loading} className="btn border border-forest text-forest hover:bg-forest hover:text-white disabled:opacity-60">
                {loading ? 'Loading…' : `Load more (${total - items.length} left)`}
              </button>
            </div>
          )}
        </Container>
      </section>

      <ProductDetail product={open} related={related} onPick={setOpen} onClose={() => setOpen(null)} />
    </>
  )
}
