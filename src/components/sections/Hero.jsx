import Button from '../ui/Button'
import PosSalesMock from '../pos/PosSalesMock'
import { heroCards, platforms } from '../../data/content'

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div
        aria-hidden="true"
        className="hero-ambient-glow pointer-events-none absolute left-1/2 top-6 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-rust/[0.18] blur-3xl"
      />
      <div className="shell relative">
        {/* Copy */}
        <div className="animate-fade-up mx-auto max-w-3xl text-center">
          <h1 className="mt-[4rem] text-[2.6rem] leading-[1] tracking-[-0.04em] sm:text-[3.5rem] lg:text-[4.2rem]">
            Billing that keeps up with <span className="text-rust">your counter</span>.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-[0.98rem] leading-relaxed text-ink/65">
            GST invoices, stock, UPI payments and reports for shops, restaurants and clinics. Bill
            in seconds, keep working when the internet drops, and close the day with numbers you
            trust.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2.5">
            <Button href="/pricing" variant="primary" className="!px-5">
              Start free for 14 days
            </Button>
            <Button href="#demo" variant="ghost" className="!px-5">
              Book a demo
            </Button>
          </div>

          <p className="mt-4 text-[0.76rem] text-ink/45">
            No card needed · Set up in 10 minutes · One account on every screen
          </p>

          <ul className="mt-4 mb-[2rem] flex flex-wrap items-center justify-center gap-2">
            {platforms.map((item) => (
              <li
                key={item.name}
                className="inline-flex items-center gap-1.5 rounded-full border border-rust/25 bg-rust/[0.06] px-2.5 py-1 text-[0.72rem] font-medium text-ink/75"
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-rust" />
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        {/* Three quick notes */}
        <div className="animate-fade-up delay-3 mt-10 grid gap-px border-t border-rust/25 pt-0 sm:grid-cols-3">
          {heroCards.map((card, i) => (
            <div
              key={card.title}
              className="py-5 sm:border-l sm:border-rust/20 sm:px-6 sm:first:border-l-0 sm:first:pl-0"
            >
              <p className="font-display text-[1.25rem] leading-tight text-ink">{card.title}</p>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-ink/55">{card.body}</p>
            </div>
          ))}
        </div>

        {/* Counter screen — straight panel with notes in a strip below */}
        <div className="animate-fade-up delay-2 relative mt-12 sm:mt-14">
          <div
            aria-hidden="true"
            className="counter-ambient-glow pointer-events-none absolute -inset-x-8 top-12 h-80 rounded-full bg-rust/[0.18] blur-3xl"
          />
          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div className="counter-head">
              <p className="label !text-rust">Counter screen</p>
              <p className="mt-1.5 font-display text-[1.15rem] leading-tight text-ink">
                Today's sales, stock and payments in one view.
              </p>
            </div>
            <p className="num text-[0.7rem] text-ink/40">Kaapi Kadaai · Counter 2 · 6:42 pm</p>
          </div>

          <div className="window relative mt-4 shadow-[0_30px_80px_-40px_rgba(0,0,0,.7)]">
            <div className="flex items-center justify-between border-b border-rust/30 bg-rust/[0.08] px-4 py-2.5">
              <div className="counter-live-status flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-rust shadow-[0_0_10px_var(--accent-glow)]"
                />
                <span className="num text-[0.66rem] font-semibold tracking-[0.14em] text-rust">
                  LIVE · COUNTER 2
                </span>
              </div>
              <span className="num hidden text-[0.66rem] text-ink/45 sm:block">
                47 bills today · UPI synced
              </span>
            </div>
            <PosSalesMock />
            <div className="grid gap-px border-t border-ink/12 bg-ink/10 sm:grid-cols-3">
              <div className="counter-note bg-paper-2 px-4 py-3">
                <p className="num text-[0.72rem] leading-relaxed text-ink/70">
                  “This is the screen my cashier sees. Nothing else.”
                </p>
                <p className="num mt-1.5 text-[0.62rem] text-ink/40">— Meena, owner</p>
              </div>
              <div className="counter-note bg-paper-2 px-4 py-3">
                <p className="label !text-[0.52rem]">Today's collection</p>
                <p className="num font-display mt-1.5 text-[1.3rem] leading-none text-ink">
                  ₹1,84,250
                </p>
                <p className="num mt-1 text-[0.66rem] font-semibold text-rust">+18% vs last week</p>
              </div>
              <div className="counter-note bg-paper-2 px-4 py-3">
                <p className="label !text-[0.52rem]">Bills in the last hour</p>
                <p className="num font-display mt-1.5 text-[1.3rem] leading-none text-ink">12</p>
                <p className="num mt-1 text-[0.66rem] text-ink/45">Avg. 3.1s per bill</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
