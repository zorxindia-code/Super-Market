import { lazy, Suspense } from 'react'
import Hero from '../sections/landing/Hero.jsx'
import CategoryTicker from '../sections/landing/CategoryTicker.jsx'
import Categories from '../sections/landing/Categories.jsx'

// Below-the-fold sections are lazy-loaded into their own chunks
const Showcase = lazy(() => import('../sections/landing/Showcase.jsx'))
const OrganicBand = lazy(() => import('../sections/landing/OrganicBand.jsx'))
const AboutUs = lazy(() => import('../sections/landing/AboutUs.jsx'))
const Contact = lazy(() => import('../sections/landing/Contact.jsx'))

const Placeholder = () => <div className="min-h-[60vh]" />

/** One page, in the same order as the navbar: Home → Shop → About → Contact. */
export default function Home() {
  return (
    <>
      <Hero />
      <CategoryTicker />
      <Categories />
      <Suspense fallback={<Placeholder />}>
        <Showcase />
        <OrganicBand />
        <AboutUs />
        <Contact />
      </Suspense>
    </>
  )
}
