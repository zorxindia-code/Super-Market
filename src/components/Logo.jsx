import { Leaf } from 'lucide-react'
import { scrollToId } from '../lib/scrollTo.js'

export default function Logo({ className = '', size = 'md' }) {
  const big = size === 'lg'
  return (
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault()
        scrollToId('home')
      }}
      aria-label="Fresh & Best supermarket, home"
      className={`group inline-flex shrink-0 flex-col items-center leading-none ${className}`}
    >
      <span className={`relative whitespace-nowrap font-display font-extrabold tracking-tight ${big ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl md:text-3xl'}`}>
        <Leaf
          size={big ? 16 : 12}
          className="absolute -top-2.5 left-[1.1em] rotate-12 fill-[#8bc53f] text-[#8bc53f] transition-transform duration-500 group-hover:-rotate-12"
          aria-hidden="true"
        />
        <span className="text-[#8bc53f]">FRESH</span> <span className="text-brand-yellow">&amp; BEST</span>
      </span>
      <span className={`whitespace-nowrap font-semibold tracking-[0.25em] text-ink/70 ${big ? 'mt-1 text-sm' : 'mt-0.5 text-[9px]'}`}>supermarket</span>
    </a>
  )
}
