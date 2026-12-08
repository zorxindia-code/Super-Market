import { Check, Search } from 'lucide-react'

/**
 * The open list of CategorySelect: an optional search box on top, then the (filtered) options.
 * `items` are { v, label } in list order; `active` is the highlighted one's index.
 */
export default function SelectList({ id, label, items, value, active, setActive, onPick, listRef, search }) {
  return (
    <div className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-sage bg-white shadow-[0_18px_40px_-15px_rgb(47_81_41/0.45)]">
      {search && (
        <div className="relative border-b border-lime-light p-1.5">
          <Search size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            autoFocus
            type="search"
            value={search.query}
            onChange={(e) => search.setQuery(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}s…`}
            aria-label={`Search ${label.toLowerCase()}s`}
            aria-controls={id}
            aria-activedescendant={items[active] ? `${id}-${items[active].v}` : undefined}
            className="w-full rounded-lg bg-paper py-2 pl-8 pr-3 text-base outline-none focus:ring-2 focus:ring-forest/15 sm:text-sm"
          />
        </div>
      )}
      <ul ref={listRef} id={id} role="listbox" aria-label={label} data-lenis-prevent className="scroll-thin max-h-56 overflow-y-auto p-1">
        {items.map(({ v, label: text }, i) => {
          const selected = v === String(value)
          return (
            <li
              key={v}
              id={`${id}-${v}`}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setActive(i)}
              onClick={() => onPick(v)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${i === active ? 'bg-lime-light text-forest-dark' : 'text-ink/80'} ${selected ? 'font-semibold' : ''}`}
            >
              <span className="truncate">{text}</span>
              {selected && <Check size={15} className="shrink-0 text-forest" />}
            </li>
          )
        })}
        {!items.length && <li className="px-3 py-4 text-center text-sm text-ink/50">No matches for “{search?.query.trim()}”</li>}
      </ul>
    </div>
  )
}
