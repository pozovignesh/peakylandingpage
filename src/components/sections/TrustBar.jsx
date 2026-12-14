import { customers } from '../../data/content'

export default function TrustBar() {
  return (
    <section className="border-b border-ink/15">
      <div className="shell py-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:gap-10">
          <p className="label shrink-0">2,400+ counters bill with us</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {customers.map((name, i) => (
              <span key={name} className="flex items-center gap-5">
                {i > 0 ? <span className="dot bg-ink/25" /> : null}
                <span className="text-[0.85rem] text-ink/55">{name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
