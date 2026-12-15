import { useEffect, useRef, useState } from 'react'

/* Fades a block in when it scrolls into view. Falls back to visible when
   IntersectionObserver is missing or the user asks for less motion. */
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setShown(true)
      return undefined
    }

    // Any block at or above the current viewport is already "in": show it
    // straight away. This covers a refresh in the middle of the page and
    // browser scroll restoration.
    const isRevealed = () => el.getBoundingClientRect().top < window.innerHeight * 0.92

    if (isRevealed()) {
      setShown(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
    )

    observer.observe(el)

    const onRestore = () => {
      if (isRevealed()) {
        setShown(true)
        observer.disconnect()
        removeListeners()
      }
    }
    const removeListeners = () => {
      window.removeEventListener('scroll', onRestore)
      window.removeEventListener('load', onRestore)
    }
    window.addEventListener('scroll', onRestore, { passive: true })
    window.addEventListener('load', onRestore)

    return () => {
      observer.disconnect()
      removeListeners()
    }
  }, [])

  return (
    <Tag
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${shown ? 'reveal--in' : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}
