import { useEffect, useState } from 'react'
import Loader from './components/ui/Loader'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Hero from './components/sections/Hero'
import TrustBar from './components/sections/TrustBar'
import ScaleStats from './components/sections/ScaleStats'
import ProductShowcase from './components/sections/ProductShowcase'
import BillingVideo from './components/sections/BillingVideo'
import Outcomes from './components/sections/Outcomes'
import UseCases from './components/sections/UseCases'
import Results from './components/sections/Results'
import Blog from './components/sections/Blog'
import CtaBanner from './components/sections/CtaBanner'
import PricingPage from './pages/PricingPage'
import LoginPage from './pages/LoginPage'
import ContactPage from './pages/ContactPage'

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

const HOME_SECTIONS = new Set(['top', 'product', 'solutions', 'customers', 'pricing', 'demo'])

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  const [pendingHash, setPendingHash] = useState(() =>
    window.location.hash ? window.location.hash : null
  )

  // Clean any hash present on first load.
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }, [])

  // Scroll to a pending hash once the target page has rendered.
  useEffect(() => {
    if (!pendingHash) return
    const id = pendingHash.replace(/^#/, '')
    let attempts = 0
    let timer = null
    const tryScroll = () => {
      const el = id ? document.getElementById(id) : null
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
        setPendingHash(null)
        return
      }
      if (attempts < 20) {
        attempts += 1
        timer = setTimeout(tryScroll, 50)
      } else {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
        setPendingHash(null)
      }
    }
    timer = setTimeout(tryScroll, 50)
    return () => {
      if (timer) clearTimeout(timer)
    }
  }, [path, pendingHash])

  useEffect(() => {
    const onPop = () => {
      setPath(normalizePath(window.location.pathname))
      if (window.location.hash) setPendingHash(window.location.hash)
    }
    window.addEventListener('popstate', onPop)

    const onClick = (e) => {
      const a = e.target.closest('a')
      if (!a) return
      const href = a.getAttribute('href')
      if (!href) return
      if (!href.startsWith('#') && !href.startsWith('/')) return

      // Split href into path and hash parts.
      let pathPart = ''
      let hash = ''
      if (href.startsWith('#')) {
        hash = href
      } else {
        const idx = href.indexOf('#')
        if (idx >= 0) {
          pathPart = href.slice(0, idx)
          hash = href.slice(idx)
        } else {
          pathPart = href
        }
      }
      if (pathPart === '') pathPart = path
      else pathPart = normalizePath(pathPart)

      const samePath = pathPart === path

      if (samePath) {
        if (hash) {
          const id = hash.slice(1)
          const el = id ? document.getElementById(id) : null
          if (el) {
            e.preventDefault()
            el.scrollIntoView({ behavior: 'smooth', block: 'start' })
            window.history.replaceState(null, '', window.location.pathname + window.location.search)
            return
          }
          // Target not on this page: if it is a home section, go home and scroll there.
          if (path !== '/' && HOME_SECTIONS.has(id)) {
            e.preventDefault()
            window.history.pushState(null, '', '/')
            setPath('/')
            setPendingHash(hash)
            window.scrollTo({ top: 0 })
            return
          }
          // No target: keep the URL clean.
          e.preventDefault()
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
          return
        }
        // Same path, no hash: scroll to top.
        e.preventDefault()
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      // Different path: navigate without putting a hash in the URL.
      e.preventDefault()
      window.history.pushState(null, '', pathPart)
      setPath(pathPart)
      if (hash) setPendingHash(hash)
      window.scrollTo({ top: 0 })
    }

    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [path])

  const isPricing = path === '/pricing'
  const isLogin = path === '/login'
  const isContact = path === '/contact'

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Loader />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[3px] focus:bg-rust focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-paper"
      >
        Skip to content
      </a>
      <Navbar />
      {isPricing ? (
        <PricingPage />
      ) : isLogin ? (
        <LoginPage />
      ) : isContact ? (
        <ContactPage />
      ) : (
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
      )}
      <Footer />
    </div>
  )
}