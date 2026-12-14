import { useState } from 'react'
import Reveal from '../ui/Reveal'
import SectionHeading from '../ui/SectionHeading'

const ENDPOINT = 'https://formsubmit.co/ajax/pozo.vignesh@gmail.com'

export default function Contact() {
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
    } catch (err) {
      setStatus('error')
      setMessage(
        'Could not send right now. Email us directly at pozo.vignesh@gmail.com.'
      )
    }
  }

  const mailtoHref = `mailto:pozo.vignesh@gmail.com?subject=${encodeURIComponent(
    'PeakyBiller enquiry'
  )}&body=${encodeURIComponent(
    `First name: ${form.firstName}\nLast name: ${form.lastName}\nMobile: ${form.mobile}\nEmail: ${form.email}\nComment: ${form.comment}`
  )}`

  return (
    <section id="contact" className="section-pad bg-paper">
      <div className="shell">
        <Reveal className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="contact-copy">
            <SectionHeading
              eyebrow="Contact us"
              title="Talk to the PeakyBiller team"
              body="Send an enquiry and we will get back to you the same day. Every detail you enter reaches pozo.vignesh@gmail.com."
            />
            <div className="mt-6 space-y-3 text-[1.05rem] leading-relaxed text-ink/60">
              <p>Free setup call for new counters.</p>
              <p>Hardware, GST and migration help included.</p>
              <a
                href="mailto:pozo.vignesh@gmail.com"
                className="inline-block font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                pozo.vignesh@gmail.com
              </a>
            </div>
          </div>

          <form
            className="contact-form grid gap-4 rounded-[16px] border border-ink/10 bg-paper p-6 shadow-sm"
            onSubmit={onSubmit}
            noValidate
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">First name</span>
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={onChange}
                  required
                  className="rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition focus:border-ink/40"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-[0.85rem] font-medium text-ink/70">Last name</span>
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={onChange}
                  required
                  className="rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition focus:border-ink/40"
                />
              </label>
            </div>

            <label className="grid gap-1.5">
              <span className="text-[0.85rem] font-medium text-ink/70">Mobile number</span>
              <input
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={onChange}
                required
                className="rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition focus:border-ink/40"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-[0.85rem] font-medium text-ink/70">Email</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={onChange}
                required
                className="rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition focus:border-ink/40"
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
                className="rounded-[10px] border border-ink/15 bg-paper px-3 py-2.5 text-[1rem] text-ink outline-none transition focus:border-ink/40"
              />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn btn--primary !px-5 disabled:opacity-60"
              >
                {status === 'loading' ? 'Sending...' : 'Send enquiry'}
              </button>
              <a
                href={mailtoHref}
                className="text-[0.9rem] font-medium text-ink/60 underline decoration-ink/20 underline-offset-4 hover:text-ink"
              >
                Or email directly
              </a>
            </div>

            {message ? (
              <p
                className={`text-[0.95rem] ${
                  status === 'success' ? 'text-ink/80' : 'text-ink/60'
                }`}
              >
                {message}
              </p>
            ) : null}
          </form>
        </Reveal>
      </div>
    </section>
  )
}