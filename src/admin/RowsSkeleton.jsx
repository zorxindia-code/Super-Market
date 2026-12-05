const card = 'shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)]'

function TableRow() {
  return (
    <tr>
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="shimmer size-12 shrink-0 rounded-xl" />
          <div className="w-full space-y-2">
            <div className="shimmer h-3.5 w-2/3 rounded-full" />
            <div className="shimmer h-2.5 w-1/4 rounded-full" />
          </div>
        </div>
      </td>
      <td className="px-4 py-3"><div className="shimmer h-6 w-24 rounded-full" /></td>
      <td className="px-4 py-3"><div className="shimmer h-4 w-20 rounded-full" /></td>
      <td className="px-4 py-3"><div className="shimmer h-3.5 w-14 rounded-full" /></td>
      <td className="px-5 py-3">
        <div className="flex justify-end gap-1.5">
          <div className="shimmer size-9 rounded-lg" />
          <div className="shimmer size-9 rounded-lg" />
        </div>
      </td>
    </tr>
  )
}

function MobileCard() {
  return (
    <div className={`flex gap-3 rounded-2xl bg-white p-3 ${card}`}>
      <div className="shimmer size-20 shrink-0 rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="shimmer h-4 w-3/4 rounded-full" />
        <div className="shimmer mt-2 h-3 w-1/2 rounded-full" />
        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="shimmer h-4 w-16 rounded-full" />
          <div className="flex gap-1.5">
            <div className="shimmer size-9 rounded-lg" />
            <div className="shimmer size-9 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Shimmering stand-in shaped like ProductRows: table on desktop, cards on phones / tablets. */
export default function RowsSkeleton({ count = 6 }) {
  const rows = Array.from({ length: count }, (_, i) => i)
  return (
    <div role="status" aria-label="Loading products">
      <div className={`hidden overflow-hidden rounded-2xl bg-white lg:block ${card}`}>
        <table className="w-full text-left text-sm">
          <thead className="bg-lime-light/60 text-xs uppercase tracking-wider text-ink/55">
            <tr>
              {['Product', 'Category', 'Price', 'Tag'].map((h) => <th key={h} className="px-5 py-3.5 font-semibold">{h}</th>)}
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lime-light">{rows.map((i) => <TableRow key={i} />)}</tbody>
        </table>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">{rows.map((i) => <MobileCard key={i} />)}</div>
    </div>
  )
}
