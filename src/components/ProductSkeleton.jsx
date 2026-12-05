/** Shimmering stand-in with the same shape as ProductCard, shown while products load. */
export function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col items-center rounded-2xl bg-white p-3 sm:rounded-3xl sm:p-4 shadow-[0_6px_24px_rgb(51_80_47/0.08)]">
      <div className="shimmer mt-3 aspect-square w-[85%] rounded-full sm:mt-4 sm:w-4/5" />
      <div className="shimmer mt-4 h-2.5 w-1/3 rounded-full" />
      <div className="shimmer mt-2.5 h-4 w-2/3 rounded-full sm:h-5" />
      <div className="shimmer mt-2 h-3 w-1/4 rounded-full" />
      <div className="mt-auto flex w-full items-center justify-between pt-4">
        <div className="shimmer h-6 w-16 rounded-full sm:w-20" />
        <div className="shimmer size-9 rounded-full sm:size-11" />
      </div>
    </div>
  )
}

/** A grid of skeleton cards, laid out like the products grid. */
export function SkeletonGrid({ count = 8, className = '' }) {
  return (
    <div role="status" aria-label="Loading products" className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  )
}
