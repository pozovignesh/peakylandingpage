import logoPng from '../../assets/peakybiller-logo.png'

export default function Logo({ className = '' }) {
  return (
    <a
      href="/"
      aria-label="PeakyBiller home"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <img
        src={logoPng}
        alt=""
        aria-hidden="true"
        className="h-9 w-9 shrink-0 object-contain"
      />
      <span className="font-display text-[1.04rem] font-semibold leading-none tracking-[-0.03em] text-ink">
        Peaky<span className="text-rust">Biller</span>
      </span>
    </a>
  )
}
