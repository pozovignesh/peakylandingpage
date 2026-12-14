import SectionHeading from '../ui/SectionHeading'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'
import { stories } from '../../data/content'

export default function Results() {
  return (
    <section id="customers" className="section border-b border-ink/15 bg-paper-2/50">
      <div className="shell">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Real results"
            title="Stories from counters that never stop"
            body="Owners run their day better when billing, stock and payments sit in one place."
          />
        </Reveal>

        <div className="mt-10 grid gap-px border border-ink/15 bg-ink/12 lg:grid-cols-3">
          {stories.map((story, i) => (
            <Reveal key={story.name} delay={i * 90} as="figure" className="lift flex flex-col bg-paper p-6">
              <span className="tag !border-rust/40 !text-rust">{story.metric}</span>
              <blockquote className="mt-4 flex-1 font-display text-[1.15rem] leading-[1.35] text-ink/90">
                “{story.quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/15 pt-4">
                <span className="grid h-8 w-8 place-items-center rounded-full border border-rust/40 font-display text-[0.8rem] text-rust">
                  {story.name.charAt(0)}
                </span>
                <div className="story-author">
                  <p className="text-[0.83rem] font-medium text-ink">{story.name}</p>
                  <p className="text-[0.74rem] leading-snug text-ink/50">{story.role}</p>
                </div>
              </figcaption>
            </Reveal>
          ))}
        </div>

        <Reveal delay={80} className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink/15 pt-5">
          <p className="max-w-md text-[0.82rem] leading-relaxed text-ink/50">
            Average result across 2,400 counters: billing drops to 3.1 seconds and stock mismatch
            stays under 1%.
          </p>
          <Button href="#demo" variant="ghost" className="!px-4 !py-2 !text-[0.8rem]">
            Talk to a customer
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
