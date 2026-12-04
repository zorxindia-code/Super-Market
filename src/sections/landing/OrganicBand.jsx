import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import Container from '../../components/Container.jsx'
import Reveal from '../../components/Reveal.jsx'
import { img } from '../../data/images.js'
import { showCategory } from '../../lib/shopFilter.js'

export default function OrganicBand() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['10%', '-6%'])

  return (
    <section ref={ref} className="relative overflow-hidden bg-sage py-16 md:py-24 lg:py-28">
      <motion.img
        style={{ x }}
        src={img('1597362925123-77861d3fbac7', 1100, 700)}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-y-0 right-0 h-full w-full object-cover opacity-30 md:w-3/5 md:opacity-60 md:[mask-image:linear-gradient(to_right,transparent,black_35%)]"
      />
      <Container className="relative">
        <Reveal><h2 className="font-display text-4xl font-medium text-forest sm:text-5xl md:text-6xl">100% Organic</h2></Reveal>
        <motion.p
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 inline-block bg-forest px-4 py-1 font-display text-2xl text-white sm:text-3xl md:text-4xl"
        >
          Fresh &amp; Healthy
        </motion.p>
        <Reveal delay={0.4}>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/70">
            Our organic aisle is stocked with certified produce grown without chemical pesticides.
            Better for you, better for the soil, and it simply tastes better.
          </p>
        </Reveal>
        <Reveal delay={0.5}>
          <button onClick={() => showCategory('Vegetables')} className="btn mt-7 bg-forest text-white hover:bg-forest-dark">Shop Organic</button>
        </Reveal>
      </Container>
    </section>
  )
}
