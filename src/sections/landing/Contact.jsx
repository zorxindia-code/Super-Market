import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import Container from '../../components/Container.jsx'
import Reveal from '../../components/Reveal.jsx'
import { STORE, mailHref, mapsHref, telHref } from '../../data/store.js'

// Same details as the footer; each card opens maps, the dialler or mail, except the hours
const info = [
  { Icon: MapPin, title: 'Visit Us', text: STORE.address, href: mapsHref, external: true },
  { Icon: Phone, title: 'Call Us', text: STORE.phone, href: telHref },
  { Icon: Mail, title: 'Email', text: STORE.email, href: mailHref },
  { Icon: Clock, title: 'Open Daily', text: STORE.hours },
]

const field = 'w-full rounded-md border border-sage bg-white px-4 py-3 text-base outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15'

export default function Contact() {
  const [sent, setSent] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    setSent(true)
    e.currentTarget.reset()
  }

  return (
    <section id="contact" className="bg-lime-light py-16 md:py-24 lg:py-28">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Reveal><h2 className="heading">Contact Us</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-3 text-base text-ink/65">Questions about an order, bulk orders or feedback? We reply within a day.</p></Reveal>
        </div>

        <div className="mt-10 grid gap-6 md:mt-12 lg:grid-cols-5 lg:gap-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
            {info.map(({ Icon, title, text, href, external }, i) => {
              const Card = href ? 'a' : 'div'
              return (
                <Reveal key={title} from="left" delay={i * 0.08}>
                  <Card
                    {...(href && { href, ...(external && { target: '_blank', rel: 'noopener noreferrer' }) })}
                    className="leaf flex h-full items-center gap-4 bg-white p-4 sm:p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-forest text-white"><Icon size={20} /></span>
                    <div className="min-w-0">
                      <p className="font-display text-forest">{title}</p>
                      <p className="break-words text-sm text-ink/70 sm:text-base">{text}</p>
                    </div>
                  </Card>
                </Reveal>
              )
            })}
          </div>

          <Reveal from="right" className="lg:col-span-3">
            <div className="leaf-alt bg-white p-5 shadow-lg sm:p-8 md:p-10">
              <h3 className="font-display text-2xl text-forest sm:text-3xl">Send a Message</h3>
              <form onSubmit={onSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
                <input required name="name" placeholder="Your name" aria-label="Your name" className={field} />
                <input required type="email" name="email" placeholder="Email address" aria-label="Email address" className={field} />
                <input name="phone" placeholder="Phone (optional)" aria-label="Phone" className={`${field} md:col-span-2`} />
                <textarea required name="message" rows={4} placeholder="How can we help?" aria-label="Message" className={`${field} md:col-span-2`} />
                <div className="md:col-span-2">
                  <button type="submit" className="btn bg-forest text-white hover:bg-forest-dark">Send Message <Send size={15} /></button>
                </div>
              </form>
              <AnimatePresence>
                {sent && (
                  <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 flex items-center gap-2 rounded-md bg-lime-light px-4 py-3 text-base text-forest">
                    <CheckCircle2 size={18} /> Thanks! Your message is on its way.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
