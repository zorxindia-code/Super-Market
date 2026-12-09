import { ChevronDown, ChevronUp } from 'lucide-react'
import { getLenis } from '../../hooks/useLenis.js'

const NAV_OFFSET = 96 // keep the filters clear of the fixed navbar

/** "Load more" while products are left, "Show less" once more than the first page is open. */
export default function MoreLess({ shown, total, page, loading, onMore, onLess, topId }) {
  const less = () => {
    onLess()
    // The list shrinks, so bring its top back into view instead of leaving the shopper in empty space
    const el = document.getElementById(topId)
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(top, { duration: 0.8, force: true })
    else window.scrollTo({ top, behavior: 'smooth' })
  }
  if (total <= shown && shown <= page) return null

  return (
    <div className="mt-10 flex flex-wrap justify-center gap-3">
      {total > shown && (
        <button onClick={onMore} disabled={loading} className="btn border border-forest text-forest hover:bg-forest hover:text-white disabled:opacity-60">
          {loading ? 'Loading…' : <>Load more ({total - shown} left) <ChevronDown size={16} /></>}
        </button>
      )}
      {shown > page && (
        <button onClick={less} disabled={loading} className="btn border border-sage bg-white text-ink/70 hover:border-forest hover:text-forest disabled:opacity-60">
          Show less <ChevronUp size={16} />
        </button>
      )}
    </div>
  )
}
