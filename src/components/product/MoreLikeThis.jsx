import { img } from '../../data/images.js'

/** Row of small photo tiles (the "Ingredients" row of the design): other products to look at. */
export default function MoreLikeThis({ items, category, onPick }) {
  if (!items.length) return null
  return (
    <section className="pt-6">
      <h3 className="px-6 font-display text-lg font-bold text-forest-dark">More {category}</h3>
      <div data-lenis-prevent className="mt-3 flex gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none]">
        {items.map((p) => (
          <button key={p.id} onClick={() => onPick(p)} title={p.name} aria-label={`Show ${p.name}`} className="group w-16 shrink-0 text-center">
            <span className="block rounded-2xl bg-paper p-1.5 ring-1 ring-sage transition group-hover:ring-forest">
              <img src={img(p.image, 120, 120)} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
            </span>
            <span className="mt-1 block truncate text-[11px] text-ink/60">{p.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
