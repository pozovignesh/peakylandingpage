import { Timer } from 'lucide-react'
import Reveal from '../ui/Reveal'

const facts = [
  { label: 'Bill time', value: '3.1s' },
  { label: 'Items on the bill', value: '4' },
  { label: 'Cuts in the clip', value: '0' },
]

export default function BillingVideo() {
  return (
    <section className="section border-b border-ink/15">
      <div className="video-div-1 shell">
        <div className="video-div-2 billing-video-panel relative overflow-hidden rounded-[20px] border border-ink/12 bg-gradient-to-br from-rust/[0.10] via-paper-2 to-paper p-6 sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="video-div-3 pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rust/10 blur-3xl"
          />

          <div className="video-div-4 relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-rust/40 bg-rust/[0.08] px-3.5 py-1 text-[0.66rem] font-medium uppercase tracking-[0.14em] text-rust">
                On camera
              </span>
              <h2 className="mt-4 max-w-md text-[2rem] leading-[1.06] text-ink sm:text-[2.6rem]">
                A full bill in 3.1 seconds, in one take
              </h2>
              <p className="mt-4 max-w-md text-[0.94rem] leading-relaxed text-ink/60">
                Watch a real counter screen on a phone: scan the items, take the UPI payment, send
                the invoice on WhatsApp. The clock runs the whole time — no cuts, no edits.
              </p>

              <div className="video-div-5 mt-7 grid max-w-md grid-cols-3 gap-3">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="video-div-6 rounded-[12px] border border-ink/12 bg-paper/70 px-4 py-4"
                  >
                    <p className="num font-display text-[1.6rem] leading-none text-rust">
                      {fact.value}
                    </p>
                    <p className="label mt-2 !text-[0.55rem]">{fact.label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-6 max-w-md text-[0.8rem] leading-relaxed text-ink/45">
                The same screens open on the web, on a Windows or Mac counter, and on Android, iOS
                and tablet.
              </p>
            </Reveal>

            <Reveal delay={90} className="justify-self-center">
              <div className="video-div-7 relative">
                <div className="video-div-8 relative w-[16rem] rounded-[1.7rem] border border-rust/30 bg-paper-2 p-2 shadow-[0_30px_80px_-40px_rgba(0,255,127,0.55)] sm:w-[18rem]">
                  <div className="video-div-9 mx-auto mb-1.5 h-1 w-10 rounded-full bg-ink/20" />
                  <div className="video-div-10 overflow-hidden rounded-[1.1rem]">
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

                <span className="absolute -left-4 top-8 inline-flex items-center gap-1.5 rounded-full border border-rust/40 bg-paper px-3 py-1.5 text-[0.72rem] font-medium text-rust shadow-sm sm:-left-8">
                  <Timer size={14} aria-hidden="true" />
                  3.1s
                </span>
              </div>
              <p className="mt-3 text-center text-[0.72rem] text-ink/40">
                Screen recording of the counter demo · one take
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
