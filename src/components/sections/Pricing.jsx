import { Check, Loader2 } from 'lucide-react'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'
import { pricingNotes } from '../../data/content'
import { usePublicPlans } from '../../lib/plans'

export default function Pricing() {
  const { plans, loading } = usePublicPlans()
  return (
    <section id="pricing" className="section border-b border-ink/15">
      <div className="pricing-div-1 shell">
        <div className="pricing-div-2 grid gap-10 lg:grid-cols-[19rem_1fr] lg:gap-16">
          {/* Side note — scrolls with the page */}
          <Reveal className="lg:self-start">
            <div className="pricing-div-3 flex items-center gap-2">
              <span className="num font-display text-[0.95rem] leading-none text-rust">05</span>
              <span className="h-px w-8 bg-ink/20" />
            </div>
            <p className="label mt-4 !text-ink/45">Pricing</p>
            <h2 className="mt-2 text-[1.9rem] leading-[1.08] text-ink sm:text-[2.3rem]">
              Simple plans, no surprise bills
            </h2>
            <p className="mt-3 text-[0.9rem] leading-relaxed text-ink/60">
              Pay for the counters you run. Every plan includes GST invoices, UPI payments, offline
              billing and the web, desktop, Android, iOS and tablet apps.
            </p>

            <ul className="mt-6 border-t border-ink/15">
              {pricingNotes.map((note) => (
                <li
                  key={note}
                  className="flex items-center border-b border-ink/10 py-2.5 text-[0.8rem] text-ink/55"
                >
                  {note}
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Plan rows */}
          <div className="pricing-div-4 border-t border-ink/20">
            {loading ? (
              <div className="flex items-center gap-2 py-4 text-[0.8rem] text-ink/55">
                <Loader2 size={14} className="animate-spin text-rust" aria-hidden="true" />
                <span>Refreshing live plans…</span>
              </div>
            ) : null}
            {plans.map((plan, i) => {
              const featured = plan.highlight
              return (
                <Reveal
                  key={plan.name}
                  delay={i * 80}
                  className={`border-b border-ink/15 py-7 ${
                    featured ? '-mx-4 border-l-2 border-l-rust bg-paper-2/70 px-4' : ''
                  }`}
                >
                  <div className="pricing-div-5 grid gap-x-8 gap-y-6 sm:grid-cols-[1fr_auto] sm:items-start">
                    <div className="pricing-div-6 plan-body">
                      <div className="pricing-div-7 flex flex-wrap items-center gap-3">
                        <h3 className="font-display text-[1.35rem] leading-none text-ink">
                          {plan.name}
                        </h3>
                        {plan.badge ? (
                          <span className="tag !border-transparent bg-rust !text-paper">
                            {plan.badge}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 max-w-sm text-[0.86rem] leading-relaxed text-ink/60">
                        {plan.body}
                      </p>

                      <ul className="mt-4 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
                        {plan.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-center gap-2 text-[0.83rem] text-ink/70"
                          >
                            <Check size={13} strokeWidth={3} className="shrink-0 text-rust" aria-hidden="true" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pricing-div-8 sm:w-40 sm:text-right">
                      <p className="num font-display text-[2.2rem] leading-none text-ink">
                        {plan.price}
                      </p>
                      <p className="mt-1.5 text-[0.72rem] leading-snug text-ink/45">{plan.period}</p>
                      <Button
                        href={String(plan.cta || '').toLowerCase().includes('sales') ? '/contact' : '/login'}
                        variant={featured ? 'primary' : 'ghost'}
                        className="mt-4 w-full !py-2.5 !text-[0.82rem]"
                      >
                        {plan.cta}
                      </Button>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
