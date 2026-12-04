import { motion } from 'motion/react'
import { BadgeDollarSign, ClipboardCheck, ShoppingCart } from 'lucide-react'
import Container from '../../components/Container.jsx'
import Reveal, { stagger, item } from '../../components/Reveal.jsx'

const cards = [
  { Icon: ShoppingCart, title: 'Fresh, quality products', text: 'Hand-picked produce and trusted brands on every shelf, every day.' },
  { Icon: ClipboardCheck, title: 'Trusted suppliers & hygiene standards', text: 'We work with certified suppliers and follow strict food-safety checks.' },
  { Icon: BadgeDollarSign, title: 'Fair prices and great value', text: 'Everyday low prices and weekly offers that make every shop count.' },
]

export default function WhyChooseUs() {
  return (
    <section className="pb-16 md:pb-24 lg:pb-32">
      <Container>
        <Reveal>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-forest sm:text-5xl lg:text-6xl">Why Choose Us</h2>
        </Reveal>
        <motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} className="mt-8 grid gap-4 md:mt-10 md:grid-cols-3 lg:gap-5">
          {cards.map(({ Icon, title, text }, i) => {
            const first = i === 0
            return (
              <motion.li
                key={title}
                variants={item}
                whileHover={{ y: -8 }}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl p-6 md:p-5 lg:p-7 ${first ? 'bg-forest text-white' : 'border border-forest/25 bg-white'}`}
              >
                {!first && <span className="absolute inset-0 origin-bottom scale-y-0 bg-forest transition-transform duration-500 ease-out group-hover:scale-y-100" />}
                <div className="relative">
                  <span
                    className={`grid size-11 place-items-center rounded-full transition-colors duration-500 ${
                      first ? 'bg-citrus text-forest' : 'bg-forest text-citrus group-hover:bg-citrus group-hover:text-forest'
                    }`}
                  >
                    <Icon size={20} />
                  </span>
                  <h3 className={`mt-5 font-display text-2xl font-semibold leading-tight md:text-xl lg:mt-6 lg:text-3xl transition-colors duration-500 ${first ? '' : 'text-forest group-hover:text-white'}`}>
                    {title}
                  </h3>
                  <p className={`mt-2 text-base transition-colors duration-500 ${first ? 'text-white/80' : 'text-forest/75 group-hover:text-white/80'}`}>{text}</p>
                </div>
              </motion.li>
            )
          })}
        </motion.ul>
      </Container>
    </section>
  )
}
