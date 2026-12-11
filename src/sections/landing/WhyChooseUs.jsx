import { useState } from 'react'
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
  // One green card at a time: the first one at rest, the hovered one while the pointer is over the cards
  const [hovered, setHovered] = useState(null)
  const active = hovered ?? 0

  return (
    <section className="pb-16 md:pb-24 lg:pb-32">
      <Container>
        <Reveal>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-forest sm:text-5xl lg:text-6xl">Why Choose Us</h2>
        </Reveal>
        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          onMouseLeave={() => setHovered(null)}
          className="mt-8 grid gap-4 md:mt-10 md:grid-cols-3 lg:gap-5"
        >
          {cards.map(({ Icon, title, text }, i) => {
            const on = i === active
            return (
              <motion.li
                key={title}
                variants={item}
                whileHover={{ y: -8 }}
                onMouseEnter={() => setHovered(i)}
                className={`relative cursor-pointer overflow-hidden rounded-2xl border bg-white p-6 transition-colors duration-500 md:p-5 lg:p-7 ${on ? 'border-forest' : 'border-forest/25'}`}
              >
                {/* Green fill that rises from the bottom when the card turns on, and drops away when it turns off */}
                <span className={`absolute inset-0 origin-bottom bg-forest transition-transform duration-500 ease-out ${on ? 'scale-y-100' : 'scale-y-0'}`} />
                <div className="relative">
                  <span className={`grid size-11 place-items-center rounded-full transition-colors duration-500 ${on ? 'bg-citrus text-forest' : 'bg-forest text-citrus'}`}>
                    <Icon size={20} />
                  </span>
                  <h3 className={`mt-5 font-display text-2xl font-semibold leading-tight transition-colors duration-500 md:text-xl lg:mt-6 lg:text-3xl ${on ? 'text-white' : 'text-forest'}`}>
                    {title}
                  </h3>
                  <p className={`mt-2 text-base transition-colors duration-500 ${on ? 'text-white/80' : 'text-forest/75'}`}>{text}</p>
                </div>
              </motion.li>
            )
          })}
        </motion.ul>
      </Container>
    </section>
  )
}
