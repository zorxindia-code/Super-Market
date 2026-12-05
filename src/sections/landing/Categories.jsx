import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import Container from '../../components/Container.jsx'
import Reveal, { stagger, item } from '../../components/Reveal.jsx'
import { img } from '../../data/images.js'
import { showCategory } from '../../lib/shopFilter.js'

const cats = [
  { title: 'Fruits & Vegetables', to: 'Fruits', image: '1610348725531-843dff563e2c', text: 'Seasonal fruits and farm vegetables, hand-checked and restocked every morning.' },
  { title: 'Dairy & Bakery', to: 'Dairy & Eggs', image: '1628088062854-d1870b4553da', text: 'Fresh milk, butter, cheese, eggs and bread baked in-store each day.' },
  { title: 'Pantry Staples', to: 'Staples', image: '1586201375761-83865001e31c', text: 'Rice, flour, oils, spices and pasta at everyday low prices.' },
]

export default function Categories() {
  return (
    <section id="categories" className="py-16 md:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Reveal><h2 className="heading">Shop Categories</h2></Reveal>
          <Reveal delay={0.1}>
            <p className="mt-3 text-base text-ink/65">
              Everything your home needs, neatly organised. Pick a category and start filling your basket.
            </p>
          </Reveal>
        </div>

        <motion.ul variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="mx-auto mt-16 grid max-w-md gap-16 md:mt-20 md:max-w-none md:grid-cols-3 md:gap-5 lg:gap-6">
          {cats.map((c) => (
            <motion.li key={c.title} variants={item} whileHover={{ y: -10 }} className="group cursor-pointer">
              <button onClick={() => showCategory(c.to)} className="relative block w-full cursor-pointer rounded-lg bg-gradient-to-b from-lime to-forest px-6 pt-20 pb-10 text-center text-white shadow-lg md:px-4 lg:px-6">
                {/* notch with round image */}
                <span className="absolute -top-12 left-1/2 grid size-28 -translate-x-1/2 place-items-center rounded-full bg-white">
                  <img src={img(c.image, 240, 240)} alt="" loading="lazy" className="size-22 rounded-full object-cover transition-transform duration-700 group-hover:rotate-[30deg] group-hover:scale-110" />
                </span>
                <h3 className="font-display text-xl lg:text-2xl">{c.title}</h3>
                <span className="mx-auto mt-3 block h-px w-12 bg-white/50 transition-all duration-500 group-hover:w-24" />
                <p className="mt-4 text-sm leading-relaxed text-white/85 lg:text-base">{c.text}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-base font-medium">
                  Shop now <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                </span>
              </button>
            </motion.li>
          ))}
        </motion.ul>
      </Container>
    </section>
  )
}
