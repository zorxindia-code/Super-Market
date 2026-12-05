export const box =
  'mt-1.5 w-full rounded-xl border border-sage bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10'

/** A labelled form field with its error under it. */
export function Field({ label, error, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-ink/80">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

/**
 * White card with a title, used by the admin's forms and lists.
 * `min-w-0`: a grid column is as wide as its content unless the item is allowed to shrink, and a
 * <select> listing product names is wide. Without it the card pushes the page past a phone's edge.
 */
export function Panel({ title, sub, children, className = '' }) {
  return (
    <section className={`min-w-0 rounded-2xl bg-white p-4 shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)] sm:p-6 ${className}`}>
      <h2 className="font-display text-lg font-bold text-forest-dark">{title}</h2>
      {sub && <p className="text-sm text-ink/55">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** "5 Dec, 14:30" in UAE time. */
export const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })

/** Error and "Load more" under a paged list (see usePagedList). */
export function ListFooter({ list }) {
  return (
    <>
      {list.error && <p className="mt-3 text-sm text-red-600">{list.error}</p>}
      {list.more && (
        <button onClick={list.loadMore} disabled={list.loading} className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-sage py-2.5 text-sm font-semibold text-forest hover:bg-paper disabled:opacity-60">
          {list.loading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </>
  )
}
