import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import Container from '../../components/Container.jsx'
import Reveal, { stagger, item } from '../../components/Reveal.jsx'
import CountUp from '../../components/CountUp.jsx'
import { img } from '../../data/images.js'
import { scrollToId } from '../../lib/scrollTo.js'

const stats = [
  { to: 12, suffix: '+', label: 'Years of Service' },
  { to: 4.5, decimals: 1, label: 'Market Rating' },
  { to: 350, suffix: '+', label: 'Happy Customers' },
]

export default function AboutIntro() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const smallA = useTransform(scrollYProgress, [0, 1], [50, -50])
  const smallB = useTransform(scrollYProgress, [0, 1], [-40, 60])

  return (
    <section ref={ref} className="pb-16 pt-10 md:pb-24 md:pt-14 lg:pb-28 lg:pt-16">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
        {/* Photo collage */}
        <div className="relative mx-auto aspect-[5/4] w-full max-w-md md:max-w-lg">
          <motion.img
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            src={img('1583258292688-d0213dc5a3a8', 600, 760)}
            alt="Fresh fruit stacked on supermarket shelves"
            loading="lazy"
            className="absolute left-[18%] top-0 h-full w-[52%] rounded-2xl object-cover shadow-xl"
          />
          <motion.img
            style={{ y: smallA }}
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.25 }}
            src={img('1516594798947-e65505dbb29d', 300, 300)}
            alt="Leafy greens in baskets"
            loading="lazy"
            className="absolute right-[6%] top-[10%] aspect-square w-[30%] rounded-2xl border-4 border-white object-cover shadow-lg"
          />
          <motion.img
            style={{ y: smallB }}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            src={img('1580913428735-bd3c269d6a82', 300, 300)}
            alt="Produce aisle"
            loading="lazy"
            className="absolute bottom-[12%] left-0 aspect-square w-[30%] rounded-2xl border-4 border-white object-cover shadow-lg"
          />
        </div>

        <div>
          <Reveal>
            <h2 className="font-display text-4xl font-semibold leading-tight tracking-tight text-forest sm:text-5xl xl:text-6xl">
              Bringing Freshness
              <br />
              to Your Door
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-md text-base leading-relaxed text-forest/80">
              For over a decade, Fresh &amp; Best has brought quality groceries to families across Dubai.
              We source fresh produce daily and stock the everyday essentials your home needs.
            </p>
          </Reveal>

          <motion.ul
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.5 }}
            className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-forest/20"
          >
            {stats.map((s) => (
              <motion.li key={s.label} variants={item} className="px-2 text-center first:pl-0">
                <p className="font-display text-3xl font-medium text-forest sm:text-4xl xl:text-5xl">
                  <CountUp to={s.to} suffix={s.suffix} decimals={s.decimals} />
                </p>
                <p className="mt-1 text-xs text-forest/80 sm:text-sm">{s.label}</p>
              </motion.li>
            ))}
          </motion.ul>

          <Reveal delay={0.3}>
            <button onClick={() => scrollToId('shop')} className="btn mt-8 rounded-full bg-citrus px-6 text-forest-dark hover:shadow-citrus/40">
              Learn More
            </button>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
