import Reveal from '../ui/Reveal'

const facts = [
  { label: 'Bill time', value: '3.1s' },
  { label: 'Items on the bill', value: '4' },
  { label: 'Cuts in the clip', value: '0' },
]

export default function BillingVideo() {
  return (
    <section className="section border-b border-ink/15">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
          <Reveal>
            <p className="label !text-rust">On camera</p>
            <h2 className="mt-3 max-w-md text-[1.9rem] leading-[1.08] text-ink sm:text-[2.4rem]">
              A full bill in 3.1 seconds, in one take
            </h2>
            <p className="mt-3 max-w-md text-[0.94rem] leading-relaxed text-ink/60">
              Watch a real counter screen on a phone: scan the items, take the UPI payment, send the
              invoice on WhatsApp. The clock runs the whole time — no cuts, no edits.
            </p>

            <div className="mt-6 grid max-w-md grid-cols-3 gap-px border border-ink/15 bg-ink/12">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-paper px-3 py-3.5">
                  <p className="num font-display text-[1.3rem] leading-none text-rust">
                    {fact.value}
                  </p>
                  <p className="label mt-2 !text-[0.55rem]">{fact.label}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 max-w-md text-[0.8rem] leading-relaxed text-ink/45">
              The same screens open on the web, on a Windows or Mac counter, and on Android, iOS and
              tablet.
            </p>
          </Reveal>

          <Reveal delay={90} className="justify-self-center">
            <div className="relative w-[16rem] rounded-[1.6rem] border border-ink/20 bg-paper-2 p-2 shadow-[0_30px_80px_-40px_rgba(0,255,127,0.45)] sm:w-[18rem]">
              <div className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-ink/20" />
              <div className="overflow-hidden rounded-[1.1rem]">
                <video
                  src="/videos/billing-speed.webm"
                  width={374}
                  height={648}
                  className="block h-auto w-full"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Video: a PeakyBiller counter makes a bill in 3.1 seconds"
                  onEnded={(event) => {
                    // Media-recorder files report no duration, so loop by hand.
                    event.currentTarget.currentTime = 0
                    event.currentTarget.play().catch(() => {})
                  }}
                />
              </div>
            </div>
            <p className="mt-3 text-center text-[0.72rem] text-ink/40">
              Screen recording of the counter demo · one take
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
