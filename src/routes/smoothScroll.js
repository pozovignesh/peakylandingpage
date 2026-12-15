import Lenis from 'lenis'

let lenis = null

export function initLenis() {
  if (lenis) return lenis
  lenis = new Lenis({
    duration: 0.9,
    smoothWheel: true,
    wheelMultiplier: 1.1,
    touchMultiplier: 1.5,
    autoRaf: true,
    autoResize: true,
  })
  return lenis
}

export function destroyLenis() {
  if (!lenis) return
  lenis.destroy()
  lenis = null
}

export function getLenis() {
  return lenis
}

export function scrollToTop(animate = true) {
  if (lenis) {
    lenis.scrollTo(0, { immediate: !animate, duration: 0.9 })
  } else {
    window.scrollTo({ top: 0, behavior: animate ? 'smooth' : 'auto' })
  }
}

export function scrollToElement(el) {
  if (lenis) {
    lenis.scrollTo(el, { offset: -72, duration: 0.9 })
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
