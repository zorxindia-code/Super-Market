import { motion } from 'motion/react'
import { NAV } from './NavLinks.js'

/** Navbar links for large screens, with the sliding underline under the active one. */
export default function DesktopNav({ active, go }) {
  return (
    <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
      {NAV.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={(e) => {
            e.preventDefault()
            go(id)
          }}
          className="group relative py-2 text-base"
        >
          <span className={`transition-colors ${active === id ? 'font-medium text-forest' : 'text-ink/70 group-hover:text-forest'}`}>{label}</span>
          {active === id ? (
            <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded bg-forest" />
          ) : (
            <span className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded bg-forest/40 transition-transform duration-300 group-hover:scale-x-100" />
          )}
        </a>
      ))}
    </nav>
  )
}
