import { useState } from 'react'
import { Check } from 'lucide-react'
import Logo from '../components/ui/Logo'

const _m = ['pozo.vignesh', 'gmail.com'].join('@')
const ENDPOINT = `https://formsubmit.co/ajax/${_m}`

export default function ContactPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    mobile: '',
    email: '',
    comment: '',
  })
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setMessage('')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: 'PeakyBiller enquiry',
          'First name': form.firstName,
          'Last name': form.lastName,
          Mobile: form.mobile,
          Email: form.email,
          Comment: form.comment || '-',
        }),
      })
      const data = await res.json()
      if (data.success === 'true' || data.success === true) {
        setStatus('success')
        setMessage('Thanks. Your enquiry has been sent to our team.')
        setForm({ firstName: '', lastName: '', mobile: '', email: '', comment: '' })
      } else {
        throw new Error(data.message || 'send failed')
      }
    } catch {
      setStatus('error')
      setMessage('Could not send right now. Please try again later.')
    }
  }

  const inputClass =
    'rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition placeholder:text-ink/30 focus:border-ink/40'

  return (
    <main id="main" className="main-content">
      <section className="relative overflow-hidden py-12 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rust/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full bg-rust/10 blur-3xl"
        />
        <div className="shell relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          {/* Left copy */}
          <div className="contact-copy">
            <Logo />
            <p className="label mt-10 !text-rust">Contact us</p>
            <h1 className="mt-3 max-w-md text-[2.1rem] leading-[1.08] text-ink sm:text-[2.8rem]">
              Talk to the PeakyBiller team
            </h1>
            <p className="mt-4 max-w-md text-[1rem] leading-relaxed text-ink/60">
              Send an enquiry and we will get back to you the same day.
            </p>
            <ul className="mt-8 space-y-3 border-t border-ink/15 pt-6">
              <li className="flex items-baseline gap-2.5 text-[0.92rem] text-ink/65">
                <Check size={14} strokeWidth={3} className="mt-0.5 shrink-0 text-rust" aria-hidden="true" /> Free setup call for new counters.
              </li>
              <li className="flex items-baseline gap-2.5 text-[0.92rem] text-ink/65">
                <Check size={14} strokeWidth={3} className="mt-0.5 shrink-0 text-rust" aria-hidden="true" /> Hardware, GST and migration help included.
              </li>
              <li className="flex items-baseline gap-2.5 text-[0.92rem] text-ink/65">
                <Check size={14} strokeWidth={3} className="mt-0.5 shrink-0 text-rust" aria-hidden="true" /> Reply on the same day, Monday to Saturday.
              </li>
            </ul>
          </div>

          {/* Form */}
          <form
            className="contact-form grid gap-4 rounded-[16px] border border-ink/10 bg-paper p-6 shadow-sm sm:p-8"
            onSubmit={onSubmit}
            noValidate
          >
            <div className="contact-form-head">
              <p className="font-display text-[1.35rem] leading-tight text-ink">Send an enquiry</p>
              <p className="mt-1 text-[0.9rem] text-ink/55">
                Fill this in — we will call or mail you back.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">First name</span>
                <input
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  value={form.firstName}
                  onChange={onChange}
                  required
                  className={inputClass}
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">Last name</span>
                <input
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  value={form.lastName}
                  onChange={onChange}
                  required
                  className={inputClass}
                />
              </label>
            </div>

            <label className="grid gap-1.5">
              <span className="text-[0.85rem] font-medium text-ink/70">Mobile number</span>
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                name="mobile"
                value={form.mobile}
                onChange={onChange}
                required
                className={inputClass}
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-[0.85rem] font-medium text-ink/70">Email</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                name="email"
                value={form.email}
                onChange={onChange}
                required
                className={inputClass}
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-[0.85rem] font-medium text-ink/70">
                Comment <span className="text-ink/40">(optional)</span>
              </span>
              <textarea
                name="comment"
                value={form.comment}
                onChange={onChange}
                rows={4}
                placeholder="Tell us about your shop, counters, and what you need."
                className={inputClass}
              />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn btn--primary cursor-pointer !px-5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'loading' ? 'Sending...' : 'Send enquiry'}
              </button>
            </div>

            {message ? (
              <p
                className={`text-[0.95rem] ${
                  status === 'success' ? 'text-ink/80' : 'text-ink/60'
                }`}
                role="status"
              >
                {message}
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </main>
  )
}
