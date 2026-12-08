/** Shimmering stand-in with the same shape as ProductCard, shown while products load. */
export function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col items-center overflow-hidden rounded-2xl bg-white sm:rounded-3xl shadow-[0_6px_24px_rgb(51_80_47/0.08)]">
      <div className="flex w-full flex-col items-center rounded-b-[50%_1.75rem] bg-forest/85 px-3 pb-[34%] pt-8 sm:pt-9">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/25 sm:h-5" />
        <div className="mt-2.5 h-3 w-1/2 animate-pulse rounded-full bg-white/20" />
      </div>
      <div className="shimmer -mt-[30%] aspect-square w-[64%] rounded-full border-4 border-white" />
      <div className="mt-auto flex w-full items-center justify-between px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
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
