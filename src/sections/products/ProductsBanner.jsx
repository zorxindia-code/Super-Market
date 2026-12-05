import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import Container from '../../components/Container.jsx'
import { img } from '../../data/images.js'

/** Dark green "Our Products" banner with a breadcrumb. */
export default function ProductsBanner({ category }) {
  return (
    <section className="relative mt-20 overflow-hidden bg-forest-dark py-16 text-white md:py-24">
      <img src={img('1580913428735-bd3c269d6a82', 1920, 700)} alt="" className="absolute inset-0 size-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-dark via-forest-dark/80 to-forest/40" />
      <Container className="relative">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
        >
          Our <span className="text-citrus">Products</span>
        </motion.h1>
        <motion.nav
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          aria-label="Breadcrumb"
          className="mt-4 flex items-center gap-2 text-base text-white/75"
        >
          <Link to="/" className="transition hover:text-citrus">Home</Link>
          <ChevronRight size={16} />
          <span className="text-white">{category === 'All' ? 'All Products' : category}</span>
        </motion.nav>
      </Container>
    </section>
  )
}
