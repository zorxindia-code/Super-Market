import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import SelectList from './SelectList.jsx'

// Options are plain strings (categories) or { value, label } (e.g. products)
const valueOf = (o) => (typeof o === 'object' ? String(o.value) : o)
const labelOf = (o) => (typeof o === 'object' ? o.label : o)

/**
 * Picker with a fixed-height list (a native <select> can't be given one) and a slim scrollbar.
 * Keyboard: ↑ ↓ to move, Enter to pick, Esc to close, like a normal select.
 * `searchable` adds a search box on top of the list, for long lists such as all the products.
 */
export default function CategorySelect({ value, onChange, options, label = 'Category', placeholder = '', className = '', invalid = false, searchable = false }) {
  const current = options.find((o) => valueOf(o) === String(value))
  const shown = current ? labelOf(current) : placeholder
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [query, setQuery] = useState('')
  const root = useRef(null)
  const list = useRef(null)
  const button = useRef(null)
  const id = useId()

  // The options left after the search: every word typed must appear in the name, in any order
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const items = options
    .map((o) => ({ v: valueOf(o), label: labelOf(o) }))
    .filter((o) => words.every((w) => o.label.toLowerCase().includes(w)))

  // Click anywhere else closes it
  useEffect(() => {
    if (!open) return
    const off = (e) => !root.current?.contains(e.target) && setOpen(false)
    document.addEventListener('pointerdown', off)
    return () => document.removeEventListener('pointerdown', off)
  }, [open])

  // Keep the highlighted option in view while moving with the keyboard
  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const show = () => {
    setQuery('')
    setActive(Math.max(0, options.findIndex((o) => valueOf(o) === String(value))))
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    button.current?.focus() // back from the search box, so the keyboard user isn't lost
  }
  const pick = (v) => {
    onChange(v)
    close()
  }
  const search = (q) => {
    setQuery(q)
    setActive(0) // the best match is on top
  }
  const onKey = (e) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation() // don't also close the drawer around it
      return close()
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return show()
      setActive((a) => Math.min(items.length - 1, Math.max(0, a + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if (open && (e.key === 'Enter' || (e.key === ' ' && e.target.type !== 'search'))) {
      e.preventDefault() // Enter must not submit the form around it
      if (items[active]) pick(items[active].v)
    }
  }

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKey}>
      <button
        ref={button}
        type="button"
        onClick={() => (open ? setOpen(false) : show())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label}: ${shown}`}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10 ${invalid ? 'border-red-300' : 'border-sage'}`}
      >
        <span className={`truncate ${current ? '' : 'text-ink/45'}`}>{shown}</span>
        <ChevronDown size={18} className={`shrink-0 text-ink/45 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <SelectList
          id={id}
          label={label}
          items={items}
          value={value}
          active={active}
          setActive={setActive}
          onPick={pick}
          listRef={list}
          search={searchable ? { query, setQuery: search } : null}
        />
      )}
    </div>
  )
}
