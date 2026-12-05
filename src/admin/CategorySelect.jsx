import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

/**
 * Category picker with a fixed-height list (a native <select> can't be given one) and a slim
 * scrollbar. Keyboard: ↑ ↓ to move, Enter to pick, Esc to close, like a normal select.
 */
export default function CategorySelect({ value, onChange, options, label = 'Category', className = '', invalid = false }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef(null)
  const list = useRef(null)
  const id = useId()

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
    setActive(Math.max(0, options.indexOf(value)))
    setOpen(true)
  }
  const pick = (v) => {
    onChange(v)
    setOpen(false)
  }
  const onKey = (e) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation() // don't also close the drawer around it
      return setOpen(false)
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return show()
      setActive((a) => Math.min(options.length - 1, Math.max(0, a + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault()
      pick(options[active])
    }
  }

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKey}>
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : show())}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label}: ${value}`}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10 ${invalid ? 'border-red-300' : 'border-sage'}`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown size={18} className={`shrink-0 text-ink/45 transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          aria-label={label}
          data-lenis-prevent
          className="scroll-thin absolute inset-x-0 top-full z-40 mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-sage bg-white p-1 shadow-[0_18px_40px_-15px_rgb(47_81_41/0.45)]"
        >
          {options.map((o, i) => (
            <li
              key={o}
              role="option"
              aria-selected={o === value}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(o)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${i === active ? 'bg-lime-light text-forest-dark' : 'text-ink/80'} ${o === value ? 'font-semibold' : ''}`}
            >
              <span className="truncate">{o}</span>
              {o === value && <Check size={15} className="shrink-0 text-forest" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
