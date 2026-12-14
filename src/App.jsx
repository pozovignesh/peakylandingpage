import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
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

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

function scrollToTopSmooth(animate = true) {
  const smoother = ScrollSmoother.get()
  if (smoother) {
    smoother.scrollTo(0, animate)
  } else {
    window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' })
  }
}

function scrollToElementSmooth(el) {
  const smoother = ScrollSmoother.get()
  if (smoother) {
    smoother.scrollTo(el, true, 'top 72px')
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const HOME_SECTIONS = new Set(['top', 'product', 'solutions', 'customers', 'pricing', 'demo'])

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  const [loader, setLoader] = useState({ key: 0, mode: 'initial', active: true })
  const pathRef = useRef(path)
  pathRef.current = path

  const loaderSeqRef = useRef(0)
  const transitionActiveRef = useRef(false)
  const coveredRef = useRef(false)
  const pendingTargetRef = useRef(null)

  const [pendingHash, setPendingHash] = useState(() =>
    window.location.hash ? window.location.hash : null
  )

  const isPricing = path === '/pricing'
  const isLogin = path === '/login'
  const isContact = path === '/contact'

  // Initialize GSAP ScrollSmoother on scrollable routes (disabled on /login and reduced motion)
  useEffect(() => {
    if (isLogin) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    document.documentElement.classList.add('has-scroll-smoother')
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.2,
      smoothTouch: 0.1,
      effects: true,
    })

    const onRefresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', onRefresh)
    document.fonts?.ready?.then(onRefresh).catch(() => {})

    return () => {
      window.removeEventListener('load', onRefresh)
      smoother.kill()
      document.documentElement.classList.remove('has-scroll-smoother')
    }
  }, [isLogin])

  // Refresh ScrollTrigger height measurements when switching between non-login routes
  useEffect(() => {
    if (isLogin) return undefined
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
    return () => cancelAnimationFrame(raf)
  }, [path, isLogin])

  const navigateTo = useCallback((nextPath, nextHash = null) => {
    const effectiveCurrent = pendingTargetRef.current ? pendingTargetRef.current.path : pathRef.current

    if (effectiveCurrent === nextPath) {
      if (nextHash) setPendingHash(nextHash)
      return
    }

    const involvesLogin = nextPath === '/login' || effectiveCurrent === '/login'
    if (involvesLogin) {
      pendingTargetRef.current = { path: nextPath, hash: nextHash }
      if (!transitionActiveRef.current || coveredRef.current) {
        transitionActiveRef.current = true
        coveredRef.current = false
        loaderSeqRef.current += 1
        setLoader({ key: loaderSeqRef.current, mode: 'transition', active: true })
      }
      return
    }

    pathRef.current = nextPath
    setPath(nextPath)
    if (nextHash) setPendingHash(nextHash)
    scrollToTopSmooth(false)
  }, [])

  const handleLoaderCovered = useCallback(() => {
    coveredRef.current = true
    const target = pendingTargetRef.current
    pendingTargetRef.current = null
    if (!target) return

    pathRef.current = target.path
    setPath(target.path)
    if (target.hash) {
      setPendingHash(target.hash)
    } else {
      setPendingHash(null)
    }
    scrollToTopSmooth(false)
  }, [])

  const handleLoaderDone = useCallback(() => {
    transitionActiveRef.current = false
    coveredRef.current = false
    setLoader((prev) => ({ ...prev, active: false }))
  }, [])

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
        scrollToElementSmooth(el)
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
      const nextPath = normalizePath(window.location.pathname)
      const nextHash = window.location.hash || null
      navigateTo(nextPath, nextHash)
    }
    window.addEventListener('popstate', onPop)

    const onClick = (e) => {
      const a = e.target.closest('a')
      if (!a) return
      const href = a.getAttribute('href')
      if (!href) return
      if (!href.startsWith('#') && !href.startsWith('/')) return

      const activePath = pendingTargetRef.current ? pendingTargetRef.current.path : pathRef.current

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
      if (pathPart === '') pathPart = activePath
      else pathPart = normalizePath(pathPart)

      const samePath = pathPart === activePath

      if (samePath) {
        if (hash) {
          const id = hash.slice(1)
          const el = id ? document.getElementById(id) : null
          if (el) {
            e.preventDefault()
            scrollToElementSmooth(el)
            window.history.replaceState(null, '', window.location.pathname + window.location.search)
            return
          }
          // Target not on this page: if it is a home section, go home and scroll there.
          if (activePath !== '/' && HOME_SECTIONS.has(id)) {
            e.preventDefault()
            window.history.pushState(null, '', '/')
            navigateTo('/', hash)
            return
          }
          // No target: keep the URL clean.
          e.preventDefault()
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
          return
        }
        // Same path, no hash: scroll to top.
        e.preventDefault()
        scrollToTopSmooth(true)
        return
      }

      // Different path: navigate without putting a hash in the URL.
      e.preventDefault()
      window.history.pushState(null, '', pathPart)
      navigateTo(pathPart, hash || null)
    }

    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('popstate', onPop)
      document.removeEventListener('click', onClick)
    }
  }, [navigateTo])

  return (
    <div className={isLogin ? 'h-dvh overflow-hidden bg-paper text-ink' : 'min-h-screen bg-paper text-ink'}>
      {loader.active ? (
        <Loader
          key={loader.key}
          mode={loader.mode}
          onCovered={handleLoaderCovered}
          onDone={handleLoaderDone}
        />
      ) : null}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[3px] focus:bg-rust focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-paper"
      >
        Skip to content
      </a>
      {!isLogin ? <Navbar /> : null}
      {isLogin ? (
        <LoginPage />
      ) : (
        <div id="smooth-wrapper">
          <div id="smooth-content" className="pt-16">
            {isPricing ? (
              <PricingPage />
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
        </div>
      )}
    </div>
  )
}
