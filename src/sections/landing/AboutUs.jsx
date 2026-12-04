import AboutBanner from './AboutBanner.jsx'
import AboutIntro from './AboutIntro.jsx'
import VisionMission from './VisionMission.jsx'
import WhyChooseUs from './WhyChooseUs.jsx'

/** The About Us design (banner, intro, vision & mission, why choose us) as one section. */
export default function AboutUs() {
  return (
    <section id="about">
      <AboutBanner />
      <AboutIntro />
      <VisionMission />
      <WhyChooseUs />
    </section>
  )
}
