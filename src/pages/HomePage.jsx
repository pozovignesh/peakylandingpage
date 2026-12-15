import Hero from '../components/sections/Hero'
import TrustBar from '../components/sections/TrustBar'
import ScaleStats from '../components/sections/ScaleStats'
import ProductShowcase from '../components/sections/ProductShowcase'
import BillingVideo from '../components/sections/BillingVideo'
import Outcomes from '../components/sections/Outcomes'
import UseCases from '../components/sections/UseCases'
import Results from '../components/sections/Results'
import Blog from '../components/sections/Blog'
import CtaBanner from '../components/sections/CtaBanner'

export default function HomePage() {
  return (
    <main id="main" className="main-content">
      <Hero />
      <TrustBar />
      <ScaleStats />
      <ProductShowcase />
      <BillingVideo />
      <Outcomes />
      <UseCases />
      <Results />
      <Blog />
      <CtaBanner />
    </main>
  )
}
