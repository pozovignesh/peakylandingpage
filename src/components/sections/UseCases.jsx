import { Check } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'
import { useCases } from '../../data/content'

export default function UseCases() {
  return (
    <section className="section border-b border-ink/15">
      <div className="usecases-div-1 shell">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="In the real world"
            title="Two counters, two very different days"
            body="A grocery shop and a cafe bill differently. PeakyBiller keeps the screens, receipts and reports that each one needs."
          />
        </Reveal>

        <div className="usecases-div-2 mt-12 space-y-12 sm:space-y-16">
          {useCases.map((item, i) => {
            const reversed = i % 2 === 1
            return (
              <div key={item.title} className="usecases-div-3 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
                <Reveal className={reversed ? 'lg:order-2' : ''}>
                  <div className="usecases-div-4 window">
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={1200}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="h-60 w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03] sm:h-80 lg:h-[21rem]"
                    />
                  </div>
                  <p className="label mt-3">
                    Fig. 0{i + 1} — {item.tag}
                  </p>
                </Reveal>

                <Reveal delay={100} className={`usecases-div-5 flex items-baseline gap-4 ${reversed ? 'lg:order-1' : ''}`}>
                  <span className="num font-display text-[2.4rem] leading-none text-rust/70">
                    0{i + 1}
                  </span>
                  <span className="h-px flex-1 bg-ink/20" />
                </Reveal>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
