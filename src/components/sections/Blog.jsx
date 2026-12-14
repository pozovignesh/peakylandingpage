import { ArrowRight } from 'lucide-react'
import Reveal from '../ui/Reveal'
import { posts } from '../../data/content'

const [featured, ...rest] = posts

export default function Blog() {
  return (
    <section id="company" className="section border-b border-ink/15 bg-paper-2/50">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="num font-display text-[0.95rem] leading-none text-rust">06</span>
            <span className="h-px w-8 bg-ink/20" />
            <p className="label !text-ink/45">Inside PeakyBiller</p>
          </div>
          <a
            href="#company"
            className="border-b border-ink/30 pb-0.5 text-[0.82rem] font-medium text-ink/60 transition-colors hover:border-rust hover:text-ink"
          >
            View all posts
          </a>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* Featured post */}
          <Reveal>
            <a href="#company" className="group block">
              <div className="flex items-center gap-3">
                <span className="tag !border-rust/40 !text-rust">{featured.tag}</span>
                <span className="text-[0.72rem] text-ink/40">{featured.date}</span>
              </div>
              <h3 className="mt-4 max-w-md font-display text-[1.5rem] leading-[1.2] text-ink transition-colors duration-300 group-hover:text-rust sm:text-[1.9rem]">
                {featured.title}
              </h3>
              <p className="mt-3 max-w-md text-[0.88rem] leading-relaxed text-ink/55">
                A short walk through what changed, why it matters at the counter, and how to move
                your store over without a day of downtime.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 border-b border-ink/30 pb-0.5 text-[0.82rem] font-medium text-ink/70 transition-colors group-hover:border-rust group-hover:text-rust">
                Read the note <ArrowRight size={13} aria-hidden="true" />
              </span>
            </a>
          </Reveal>

          {/* Other posts as a list */}
          <Reveal delay={90} className="border-t border-ink/20">
            {rest.map((post) => (
              <a
                key={post.title}
                href="#company"
                className="group flex items-start gap-4 border-b border-ink/15 py-4"
              >
                <span className="label mt-1 shrink-0 !text-[0.55rem]">{post.tag}</span>
                <p className="flex-1 font-display text-[1.02rem] leading-snug text-ink/85 transition-colors duration-300 group-hover:text-rust">
                  {post.title}
                </p>
                <span className="num shrink-0 text-[0.7rem] text-ink/35">{post.date}</span>
              </a>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
