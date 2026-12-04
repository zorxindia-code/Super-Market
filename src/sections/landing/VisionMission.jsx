import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import Container from '../../components/Container.jsx'
import { img } from '../../data/images.js'

const ease = [0.22, 1, 0.36, 1]

export default function VisionMission() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.2, 1])

  return (
    <section ref={ref} className="pb-16 md:pb-24 lg:pb-28">
      <Container className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease }}
          className="relative h-64 overflow-hidden rounded-2xl sm:h-80 lg:h-auto lg:min-h-72"
        >
          <motion.img
            style={{ scale: photoScale }}
            src={img('1601598851547-4302969d0614', 600, 760)}
            alt="Shopping trolley in a supermarket aisle"
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        </motion.div>

        <div className="grid gap-4">
          <motion.article
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease }}
            className="group relative flex cursor-pointer items-center overflow-hidden rounded-2xl border border-forest/20 bg-cream p-6 md:p-8"
          >
            <div className="relative z-10 max-w-xs sm:max-w-[55%] lg:max-w-xs">
              <h3 className="font-display text-2xl font-semibold text-forest sm:text-3xl">Vision</h3>
              <p className="mt-3 text-base leading-relaxed text-forest/80">
                To be the most trusted neighbourhood supermarket in the UAE, where every family finds
                fresh, healthy food at a fair price.
              </p>
            </div>
            <motion.img
              initial={{ rotate: 25, opacity: 0, x: 40 }}
              whileInView={{ rotate: 12, opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.2, ease }}
              src={img('1619566636858-adf3ef46400b', 300, 260)}
              alt="Crate of fresh fruit"
              loading="lazy"
              className="absolute -right-4 hidden h-32 w-36 rounded-md object-cover shadow-xl transition-transform duration-700 group-hover:rotate-0 sm:block md:right-10 md:h-36 md:w-40"
            />
          </motion.article>

          <motion.article
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: 0.15, ease }}
            className="group relative flex cursor-pointer items-center overflow-hidden rounded-2xl bg-forest p-6 text-white md:p-8"
          >
            <div className="relative z-10 max-w-xs sm:max-w-[55%] lg:max-w-xs">
              <h3 className="font-display text-2xl font-semibold sm:text-3xl">Mission</h3>
              <p className="mt-3 text-base leading-relaxed text-white/80">
                To source the freshest produce every day, partner with trusted suppliers and keep our
                shelves full of quality products for every home.
              </p>
            </div>
            <img
              src={img('1573246123716-6b1782bfc499', 400, 300)}
              alt="Colourful fresh fruit and vegetables"
              loading="lazy"
              className="absolute inset-y-0 right-0 hidden w-2/5 object-cover transition-transform duration-700 [mask-image:linear-gradient(to_right,transparent,black_30%)] group-hover:scale-110 sm:block"
            />
          </motion.article>
        </div>
      </Container>
    </section>
  )
}
