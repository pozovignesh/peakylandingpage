import Reveal from '../ui/Reveal'
import { platformCards, stats } from '../../data/content'

export default function ScaleStats() {
  return (
    <section className="border-b border-ink/15 bg-paper-2/50">
      <div className="shell py-12 sm:py-16">
        {/* Numbers */}
        <Reveal className="grid gap-8 sm:grid-cols-3 sm:gap-6">
          {stats.map((stat, i) => (
            <div key={stat.value} className={`stat-block ${i > 0 ? 'sm:border-l sm:border-ink/15 sm:pl-6' : ''}`}>
              <p className="num font-display text-[2.5rem] leading-none text-ink sm:text-[2.9rem]">
                {stat.value}
              </p>
              <p className="mt-2.5 max-w-[15rem] text-[0.8rem] leading-snug text-ink/50">
                {stat.label}
              </p>
            </div>
          ))}
        </Reveal>

        {/* Platform facts as one line of arguments */}
        <Reveal delay={80} className="mt-10 grid gap-5 border-t border-ink/15 pt-7 sm:grid-cols-2 lg:grid-cols-4">
          {platformCards.map((card) => (
            <div key={card.title} className="flex gap-3">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rust" />
              <div className="platform-fact-body">
                <p className="text-[0.88rem] font-semibold text-ink">{card.title}</p>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-ink/55">{card.body}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
