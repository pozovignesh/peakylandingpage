import Logo from '../ui/Logo'
import FooterWordmark from '../ui/FooterWordmark'
import { footerColumns } from '../../data/content'

export default function Footer() {
  return (
    <footer id="demo" className="border-t border-ink/15">
      <div className="shell py-12 sm:py-16">
        <div className="grid gap-10 pt-6 lg:grid-cols-[1.2fr_2.8fr]">
          <div className="footer-brand">
            <Logo />
            <p className="mt-4 max-w-xs text-[0.85rem] leading-relaxed text-ink/55">
              Billing, inventory and payments for Indian shops, restaurants and clinics.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="tag">Made in India</span>
              <span className="tag !border-rust/40 !text-rust">GST ready</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerColumns.map((col) => (
              <div key={col.title} className="footer-col">
                <p className="label">{col.title}</p>
                <ul className="mt-3 space-y-2">
                  {col.links.map((link) => (
                    <li key={link} className="footer-link-item">
                      <a
                        href="#top"
                        className="text-[0.85rem] text-ink/60 underline-offset-4 transition-colors hover:text-ink hover:underline"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Full-bleed wordmark — no shell padding, so it touches both edges. */}
      <div className="mt-10 border-t border-ink/15 pt-6 sm:mt-14 sm:pt-9">
        <FooterWordmark />
      </div>

      <div className="shell py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="num text-[0.75rem] text-ink/45">
            © {new Date().getFullYear()} PeakyBiller Technologies
          </p>
          <div className="flex flex-wrap gap-5 text-[0.75rem] text-ink/45">
            <a href="#top" className="hover:text-ink">
              Privacy
            </a>
            <a href="#top" className="hover:text-ink">
              Terms
            </a>
            <a href="#top" className="hover:text-ink">
              Status
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
