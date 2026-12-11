import { motion } from 'motion/react'
import Container from './Container.jsx'
import Logo from './Logo.jsx'
import SocialIcons from './SocialIcons.jsx'
import { stagger, item } from './Reveal.jsx'
import { useCart } from '../context/CartContext.jsx'
import { scrollToId } from '../lib/scrollTo.js'
import { showCategory } from '../lib/shopFilter.js'
import { STORE, mapsHref, telHref } from '../data/store.js'

const usefulLinks = [['Shop', 'shop'], ['About', 'about'], ['My Cart', 'cart'], ['Contact', 'contact'], ['Home', 'home']]
const categories = [
  ['Grocery', 'Staples'],
  ['Dairy & Egg', 'Dairy & Eggs'],
  ['Household', 'Home & Care'],
  ['Snacks', 'Snacks & Drinks'],
  ['Beverages', 'Snacks & Drinks'],
]

const linkCls = 'text-base text-citrus transition hover:translate-x-1 hover:text-white'

export default function Footer() {
  const { open } = useCart()

  return (
    <footer className="bg-forest pt-14 text-white md:pt-20">
      <Container>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <motion.div variants={item} className="col-span-2 text-center lg:col-span-1 lg:max-w-xs">
            <span className="inline-block p-1">
              {/* "supermarket" in light text, since it now sits straight on the dark green */}
              <Logo size="lg" className="[&_span.text-ink\/70]:text-white/75" />
            </span>
            <p className="mt-5 text-left text-base leading-relaxed text-white/90">
              Your neighbourhood supermarket for fresh produce, daily essentials and great value, every day.
            </p>
          </motion.div>

          <motion.div variants={item}>
            <h3 className="font-semibold">Useful Links</h3>
            <ul className="mt-5 space-y-2.5">
              {usefulLinks.map(([label, to]) => (
                <li key={label}>
                  <button onClick={() => (to === 'cart' ? open() : scrollToId(to))} className={linkCls}>{label}</button>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={item}>
            <h3 className="font-semibold">Categories</h3>
            <ul className="mt-5 space-y-2.5">
              {categories.map(([label, cat]) => (
                <li key={label}>
                  <button onClick={() => showCategory(cat)} className={linkCls}>{label}</button>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={item} className="col-span-2 lg:col-span-1">
            <h3 className="font-semibold">Store Location</h3>
            <p className="mt-5 text-base font-semibold">Location</p>
            <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="text-base text-citrus hover:text-white">{STORE.address}</a>
            <p className="mt-4 text-base font-semibold">Phone</p>
            <a href={telHref} className="text-base text-citrus hover:text-white">{STORE.phone}</a>
            <SocialIcons className="mt-5" />
          </motion.div>
        </motion.div>

        <div className="mt-14 flex flex-col items-center justify-between gap-2 border-t border-white/15 py-6 text-sm font-semibold md:flex-row">
          <p>Developed By Formographico</p>
          <p>Copyright © {new Date().getFullYear()}. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  )
}
