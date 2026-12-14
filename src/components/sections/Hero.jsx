import Button from '../ui/Button'
import DashboardMock from '../ui/DashboardMock'
import { heroCards, platforms } from '../../data/content'

export default function Hero() {
  return (
    <section id="top" className="pb-12 pt-7 sm:pb-16 sm:pt-10">
      <div className="shell">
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

          <ul className="mt-4 mb-[2rem] flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            {platforms.map((item) => (
              <li key={item.name} className="flex items-center text-[0.72rem] text-ink/55">
                {item.name}
              </li>
            ))}
          </ul>
        </div>

        {/* Three quick notes */}
        <div className="animate-fade-up delay-3 mt-10 grid gap-px border-t border-ink/20 pt-0 sm:grid-cols-3">
          {heroCards.map((card, i) => (
            <div
              key={card.title}
              className="py-5 sm:border-l sm:px-6 sm:first:border-l-0 sm:first:pl-0"
            >
              <p className="font-display text-[1.25rem] leading-tight text-ink">{card.title}</p>
              <p className="mt-1.5 text-[0.85rem] leading-relaxed text-ink/55">{card.body}</p>
            </div>
          ))}
        </div>

        {/* Counter screen — straight panel with notes in a strip below */}
        <div className="animate-fade-up delay-2 mt-12 sm:mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="counter-head">
              <p className="label">Counter screen</p>
              <p className="mt-1.5 font-display text-[1.15rem] leading-tight text-ink">
                Today's sales, stock and payments in one view.
              </p>
            </div>
            <p className="num text-[0.7rem] text-ink/40">Kaapi Kadaai · Counter 2 · 6:42 pm</p>
          </div>

          <div className="window mt-4 shadow-[0_30px_80px_-40px_rgba(0,0,0,.7)]">
            <div className="flex items-center justify-between border-b border-ink/12 px-4 py-2.5">
              <div className="counter-live-status">
                <span className="num text-[0.66rem] font-semibold tracking-[0.14em] text-ink/55">
                  LIVE · COUNTER 2
                </span>
              </div>
              <span className="num hidden text-[0.66rem] text-ink/35 sm:block">
                47 bills today · UPI synced
              </span>
            </div>
            <DashboardMock />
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
