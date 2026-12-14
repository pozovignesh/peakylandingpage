import { useEffect, useState } from 'react'

export default function Loader() {
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hold = reduce ? 250 : 1700

    document.body.style.overflow = 'hidden'

    const fadeOut = setTimeout(() => setLeaving(true), hold)
    const unmount = setTimeout(() => setDone(true), hold + 500)

    return () => {
      clearTimeout(fadeOut)
      clearTimeout(unmount)
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    if (done) document.body.style.overflow = ''
  }, [done])

  if (done) return null

  return (
    <div
      className={`loader ${leaving ? 'loader--out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading PeakyBiller"
    >
      <div className="loader__inner">
        <p className="loader__name">
          Peaky<span className="loader__accent">Biller</span>
        </p>
        <p className="loader__text">Loading</p>
      </div>
    </div>
  )
}
