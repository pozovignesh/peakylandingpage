export default function Logo({ className = '' }) {
  return (
    <a href="/" className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-[4px] bg-rust text-paper">
        <span className="font-display text-lg leading-none">P</span>
      </span>
      <span className="text-[1.02rem] font-medium tracking-tight text-ink">PeakyBiller</span>
    </a>
  )
}
