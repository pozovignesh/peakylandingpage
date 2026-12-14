import { useEffect, useRef, useState } from 'react'

export default function Loader({ mode = 'initial', onCovered, onDone }) {
  const [phase, setPhase] = useState(() => (mode === 'transition' ? 'enter' : 'hold'))
  const [unmounted, setUnmounted] = useState(false)
  const onCoveredRef = useRef(onCovered)
  const onDoneRef = useRef(onDone)
  onCoveredRef.current = onCovered
  onDoneRef.current = onDone

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf1 = 0
    let raf2 = 0
    let coverTimer = 0
    let fadeOutTimer = 0
    let fallbackTimer = 0

    // Ensure no stale body overflow lock lingers from prior runs
    if (document.body.style.overflow === 'hidden') {
      document.body.style.overflow = ''
    }

    if (mode === 'transition') {
      const fadeInMs = reduce ? 80 : 200
      const holdMs = reduce ? 80 : 420
      const fadeOutMs = reduce ? 100 : 480

      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setPhase('in')
        })
      })

      coverTimer = window.setTimeout(() => {
        onCoveredRef.current?.()
      }, fadeInMs)

      fadeOutTimer = window.setTimeout(() => {
        setPhase('out')
        fallbackTimer = window.setTimeout(() => {
          setUnmounted(true)
          onDoneRef.current?.()
        }, fadeOutMs + 40)
      }, fadeInMs + holdMs)
    } else {
      const holdMs = reduce ? 100 : 800
      const fadeOutMs = reduce ? 100 : 480

      fadeOutTimer = window.setTimeout(() => {
        setPhase('out')
        fallbackTimer = window.setTimeout(() => {
          setUnmounted(true)
          onDoneRef.current?.()
        }, fadeOutMs + 40)
      }, holdMs)
    }

    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      clearTimeout(coverTimer)
      clearTimeout(fadeOutTimer)
      clearTimeout(fallbackTimer)
    }
  }, [mode])

  if (unmounted) return null

  const stateClass =
    phase === 'enter'
      ? 'loader--enter'
      : phase === 'in'
        ? 'loader--in'
        : phase === 'out'
          ? 'loader--out'
          : ''

  return (
    <div
      className={`loader ${stateClass}`}
      role="status"
      aria-live="polite"
      aria-label="Loading PeakyBiller"
      onTransitionEnd={(e) => {
        if (phase === 'out' && e.target === e.currentTarget && e.propertyName === 'opacity') {
          setUnmounted(true)
          onDoneRef.current?.()
        }
      }}
    >
      <div className="loader__inner">
        <p className="loader__name">
          Peaky<span className="loader__accent">Biller</span>
        </p>
      </div>
    </div>
  )
}
