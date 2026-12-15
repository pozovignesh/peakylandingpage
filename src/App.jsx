import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import Loader from './components/ui/Loader'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import HomePage from './pages/HomePage'
import PricingPage from './pages/PricingPage'
import LoginPage from './pages/LoginPage'
import ContactPage from './pages/ContactPage'
import {
  HOME_SECTIONS,
  ROUTES,
  normalizePath,
  resolveRoute,
  scrollToElementSmooth,
  scrollToTopSmooth,
} from './routes/router'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

const STATIC_EXT_RE = /\.[a-z0-9]+$/i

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

  const route = resolveRoute(path)
  const isPricing = route === ROUTES.PRICING
  const isLogin = route === ROUTES.LOGIN
  const isContact = route === ROUTES.CONTACT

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
  }, [route, isLogin])

  const navigateTo = useCallback((nextPath, nextHash = null) => {
    const effectiveCurrent = pendingTargetRef.current ? pendingTargetRef.current.path : pathRef.current
    const currentRoute = resolveRoute(effectiveCurrent)
    const nextRoute = resolveRoute(nextPath)

    if (effectiveCurrent === nextPath || (currentRoute === nextRoute && currentRoute === ROUTES.HOME)) {
      if (nextHash) setPendingHash(nextHash)
      else scrollToTopSmooth(true)
      return
    }

    const involvesLogin = nextRoute === ROUTES.LOGIN || currentRoute === ROUTES.LOGIN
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
      if (id === 'top') {
        scrollToTopSmooth(true)
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
        setPendingHash(null)
        return
      }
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
  }, [route, pendingHash])

  useEffect(() => {
    const onPop = () => {
      const nextPath = normalizePath(window.location.pathname)
      const nextHash = window.location.hash || null
      navigateTo(nextPath, nextHash)
    }
    window.addEventListener('popstate', onPop)

    const onClick = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return
      }
      const a = e.target.closest('a')
      if (!a) return
      const targetAttr = a.getAttribute('target')
      if (targetAttr && targetAttr !== '_self') return
      if (a.hasAttribute('download')) return

      const href = a.getAttribute('href')
      if (!href || href.startsWith('//')) return
      if (!href.startsWith('#') && !href.startsWith('/')) return

      const pathOnly = href.split(/[?#]/)[0]
      if (pathOnly && STATIC_EXT_RE.test(pathOnly)) return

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

      const sameRoute = resolveRoute(pathPart) === resolveRoute(activePath)

      if (sameRoute) {
        if (hash) {
          const id = hash.slice(1)
          if (id === 'top') {
            e.preventDefault()
            scrollToTopSmooth(true)
            window.history.replaceState(null, '', window.location.pathname + window.location.search)
            return
          }
          const el = id ? document.getElementById(id) : null
          if (el) {
            e.preventDefault()
            scrollToElementSmooth(el)
            window.history.replaceState(null, '', window.location.pathname + window.location.search)
            return
          }
          // Target not on this page: if it is a home section, go home and scroll there.
          if (resolveRoute(activePath) !== ROUTES.HOME && HOME_SECTIONS.has(id)) {
            e.preventDefault()
            window.history.pushState(null, '', ROUTES.HOME)
            navigateTo(ROUTES.HOME, hash)
            return
          }
          // No target: keep the URL clean.
          e.preventDefault()
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
          return
        }
        // Same route, no hash: scroll to top.
        e.preventDefault()
        scrollToTopSmooth(true)
        return
      }

      // Different route: navigate without putting a hash in the URL.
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
        <div id="smooth-wrapper" className="smooth-scroll-wrapper">
          <div id="smooth-content" className="smooth-scroll-content pt-16">
            {isPricing ? (
              <PricingPage />
            ) : isContact ? (
              <ContactPage />
            ) : (
              <HomePage />
            )}
            <Footer />
          </div>
        </div>
      )}
    </div>
  )
}
