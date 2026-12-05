import { PackageOpen } from 'lucide-react'
import ProductRows from './ProductRows.jsx'
import RowsSkeleton from './RowsSkeleton.jsx'

/**
 * The products area. On desktop it fills the rest of the screen and scrolls inside itself
 * (the page around it stays put, the table header stays on top); on phones the page scrolls.
 */
export default function ProductList({ list, total, loading, newSearch, error, reload, loadMore, onEdit, onDelete }) {
  return (
    <div data-lenis-prevent className="scroll-thin mt-5 rounded-2xl lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
      {error ? (
        <div role="alert" className="rounded-2xl bg-red-50 p-6 text-center text-red-700">
          {error} <button onClick={reload} className="ml-2 font-semibold underline">Try again</button>
        </div>
      ) : newSearch || (loading && list.length === 0) ? (
        <RowsSkeleton count={Math.min(Math.max(list.length, 4), 8)} />
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-white py-16 text-ink/55"><PackageOpen size={36} /> No products found</div>
      ) : (
        <ProductRows products={list} onEdit={onEdit} onDelete={onDelete} />
      )}
      {!error && total > list.length && (
        <button onClick={loadMore} disabled={loading} className="mx-auto my-5 block rounded-xl border border-forest px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white disabled:opacity-60">
          {loading ? 'Loading…' : `Load more (${total - list.length} left)`}
        </button>
      )}
    </div>
  )
}
