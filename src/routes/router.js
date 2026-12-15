import { ScrollSmoother } from 'gsap/ScrollSmoother'

export const ROUTES = {
  HOME: '/',
  PRICING: '/pricing',
  LOGIN: '/login',
  CONTACT: '/contact',
}

export const HOME_SECTIONS = new Set([
  'top',
  'product',
  'solutions',
  'customers',
  'company',
  'pricing',
  'demo',
])

export function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '')
  return clean === '' ? '/' : clean
}

export function resolveRoute(path) {
  const normalized = normalizePath(path)
  if (normalized === ROUTES.PRICING) return ROUTES.PRICING
  if (normalized === ROUTES.LOGIN) return ROUTES.LOGIN
  if (normalized === ROUTES.CONTACT) return ROUTES.CONTACT
  return ROUTES.HOME
}

export function scrollToTopSmooth(animate = true) {
  const smoother = ScrollSmoother.get()
  if (smoother) {
    smoother.scrollTo(0, animate)
  } else {
    window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' })
  }
}

export function scrollToElementSmooth(el) {
  const smoother = ScrollSmoother.get()
  if (smoother) {
    smoother.scrollTo(el, true, 'top 72px')
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
