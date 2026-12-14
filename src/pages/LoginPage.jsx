import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Mail,
} from 'lucide-react'
import Logo from '../components/ui/Logo'

const rawApiBase = (
  import.meta.env.VITE_API_BASE_URL || 'https://litepos.onrender.com/api/v1'
).replace(/\/+$/, '')
const API_BASE = rawApiBase.endsWith('/api/v1') ? rawApiBase : `${rawApiBase}/api/v1`

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEFAULT_OTP_LENGTH = 6
const PIN_LENGTH = 4
const RESEND_SECONDS = 30

const FEATURE_SLIDES = [
  {
    title: 'Introducing smart GST & offline billing',
    body: 'Keep printing 58mm and 80mm bills over Bluetooth, USB, or LAN even when your counter loses internet.',
  },
  {
    title: 'Instant UPI, Card & Cash reconciliation',
    body: 'Track split payments, register shifts, and daily counter totals cleanly before closing your store.',
  },
  {
    title: 'Digital bills via WhatsApp, SMS & Email',
    body: 'Send itemized GST receipts directly to customers from checkout with zero extra hardware.',
  },
]

function digitsOnly(value, max) {
  return value.replace(/\D/g, '').slice(0, max)
}

function emptyDigits(length) {
  return Array(length).fill('')
}

function persistAccessToken(token, remember) {
  if (!token) return
  try {
    const primary = remember ? window.localStorage : window.sessionStorage
    const secondary = remember ? window.sessionStorage : window.localStorage
    primary.setItem('peaky-access-token', token)
    secondary.removeItem('peaky-access-token')
  } catch {
    /* ignore storage restrictions */
  }
}

async function apiPost(path, payload, signal) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  })
  const raw = await res.json().catch(() => ({}))
  const success = raw.success ?? raw.Success
  const message = raw.message ?? raw.Message
  const data = raw.data ?? raw.Data
  if (!res.ok || success === false) {
    const err = new Error(message || 'Request failed. Please try again.')
    err.data = data
    throw err
  }
  return { success, message, data }
}

function DigitCodeInput({
  length,
  values,
  onChange,
  masked = false,
  autoFocus = false,
  labelPrefix = 'Digit',
  placeholder = '',
  boxClassName = '',
  oneTimeCode = false,
}) {
  const refs = useRef([])

  useEffect(() => {
    if (autoFocus) {
      refs.current[0]?.focus()
    }
  }, [autoFocus, length])

  const handleChange = (index, rawVal) => {
    const cleaned = digitsOnly(rawVal, length)
    if (!cleaned) {
      const next = [...values]
      next[index] = ''
      onChange(next)
      return
    }
    if (cleaned.length > 1) {
      const next = [...values]
      for (let offset = 0; offset < cleaned.length && index + offset < length; offset += 1) {
        next[index + offset] = cleaned[offset]
      }
      onChange(next)
      refs.current[Math.min(index + cleaned.length, length - 1)]?.focus()
      return
    }
    const next = [...values]
    next[index] = cleaned
    onChange(next)
    if (index < length - 1) {
      refs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !values[index] && index > 0) {
      refs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault()
      refs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault()
      refs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = digitsOnly(e.clipboardData.getData('text'), length).split('')
    if (!pasted.length) return
    const next = values.map((digit, i) => pasted[i] ?? digit)
    onChange(next)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex gap-2" onPaste={handlePaste}>
      {values.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          type={masked ? 'password' : 'text'}
          inputMode="numeric"
          autoComplete={oneTimeCode && i === 0 ? 'one-time-code' : 'off'}
          aria-label={`${labelPrefix} ${i + 1}`}
          placeholder={placeholder}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          maxLength={length}
          className={`num h-12 w-full min-w-0 rounded-[10px] border border-ink/15 bg-paper text-center text-[1.15rem] font-semibold text-ink outline-none transition placeholder:text-ink/25 focus:border-rust focus:ring-2 focus:ring-rust/20 ${boxClassName}`}
        />
      ))}
    </div>
  )
}

export default function LoginPage() {
  const [flow, setFlow] = useState('email') // email | new-otp | new-setup | existing-login | forgot-reset | signed-in
  const [slide, setSlide] = useState(0)

  const [email, setEmail] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [message, setMessage] = useState('')
  const [checkingEmail, setCheckingEmail] = useState(false)

  // New-user OTP + quick-signup state
  const [otpLength, setOtpLength] = useState(DEFAULT_OTP_LENGTH)
  const [otpDigits, setOtpDigits] = useState(() => emptyDigits(DEFAULT_OTP_LENGTH))
  const [otpSent, setOtpSent] = useState(true)
  const [sandboxOtp, setSandboxOtp] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [shopName, setShopName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [setupPin, setSetupPin] = useState(() => emptyDigits(PIN_LENGTH))
  const [showSetupPin, setShowSetupPin] = useState(false)

  // Existing-user PIN / password state
  const [loginPin, setLoginPin] = useState(() => emptyDigits(PIN_LENGTH))
  const [showLoginPin, setShowLoginPin] = useState(false)
  const [useFullPassword, setUseFullPassword] = useState(false)
  const [fullPassword, setFullPassword] = useState('')
  const [showFullPassword, setShowFullPassword] = useState(false)

  // Forgot password / PIN reset state
  const [resetOtpLength, setResetOtpLength] = useState(DEFAULT_OTP_LENGTH)
  const [resetOtpDigits, setResetOtpDigits] = useState(() => emptyDigits(DEFAULT_OTP_LENGTH))
  const [resetSandboxOtp, setResetSandboxOtp] = useState('')
  const [resetSeconds, setResetSeconds] = useState(0)
  const [resetPin, setResetPin] = useState(() => emptyDigits(PIN_LENGTH))
  const [showResetPin, setShowResetPin] = useState(false)
  const [resetUseFullPassword, setResetUseFullPassword] = useState(false)
  const [resetFullPassword, setResetFullPassword] = useState('')
  const [showResetFullPassword, setShowResetFullPassword] = useState(false)

  // Signed-in display
  const [signedInInfo, setSignedInInfo] = useState({ email: '', shopName: '' })

  const checkSeqRef = useRef(0)
  const abortRef = useRef(null)
  const debounceTimerRef = useRef(null)
  const skipNextAutoCheckRef = useRef(false)

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  useEffect(() => {
    if (resetSeconds <= 0) return undefined
    const timer = setTimeout(() => setResetSeconds((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [resetSeconds])

  const runEmailCheck = async (targetEmail) => {
    const cleanEmail = targetEmail.trim().toLowerCase()
    if (!EMAIL_RE.test(cleanEmail)) return

    const reqId = ++checkSeqRef.current
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setCheckingEmail(true)
    setStatus('loading')
    setMessage('')

    try {
      const res = await apiPost(
        '/auth/check-email',
        { email: cleanEmail, sendOtpIfNew: true },
        controller.signal,
      )
      if (reqId !== checkSeqRef.current) return

      const data = res.data || {}
      setEmail(data.email || cleanEmail)

      if (data.exists) {
        setLoginPin(emptyDigits(PIN_LENGTH))
        setFullPassword('')
        setUseFullPassword(false)
        setStatus('idle')
        setMessage('')
        setFlow('existing-login')
      } else {
        const len = Number(data.otpLength) || DEFAULT_OTP_LENGTH
        const sent = data.otpSent !== false
        setOtpLength(len)
        setOtpDigits(emptyDigits(len))
        setOtpSent(sent)
        setSandboxOtp(data.sandboxOtpPreview || '')
        setSeconds(sent ? RESEND_SECONDS : 0)
        setStatus(sent ? 'idle' : 'error')
        setMessage(sent ? '' : data.message || res.message || 'Could not send OTP right now.')
        setFlow('new-otp')
      }
    } catch (err) {
      if (err?.name === 'AbortError' || reqId !== checkSeqRef.current) return
      setStatus('error')
      setMessage(err?.message || 'Unable to verify email right now. Please try again.')
    } finally {
      if (reqId === checkSeqRef.current) {
        setCheckingEmail(false)
      }
    }
  }

  // Automatic debounced email check on valid email entry
  useEffect(() => {
    if (flow !== 'email') return undefined
    const trimmed = email.trim()
    if (skipNextAutoCheckRef.current) {
      skipNextAutoCheckRef.current = false
      return undefined
    }
    if (!EMAIL_RE.test(trimmed)) {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
      return undefined
    }
    debounceTimerRef.current = setTimeout(() => {
      runEmailCheck(trimmed)
    }, 600)

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
  }, [email, flow])

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort()
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
  }, [])

  const handleEmailSubmit = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_RE.test(trimmed)) {
      setStatus('error')
      setMessage('Enter a valid email address.')
      return
    }
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    runEmailCheck(trimmed)
  }

  const changeEmail = () => {
    if (abortRef.current) abortRef.current.abort()
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    checkSeqRef.current += 1
    skipNextAutoCheckRef.current = true
    setCheckingEmail(false)
    setStatus('idle')
    setMessage('')
    setFlow('email')
  }

  const resendSignupOtp = async () => {
    if (seconds > 0 || status === 'loading') return
    setStatus('loading')
    setMessage('')
    try {
      const res = await apiPost('/auth/check-email', {
        email: email.trim(),
        sendOtpIfNew: true,
      })
      const data = res.data || {}
      const len = Number(data.otpLength) || otpLength
      const sent = data.otpSent !== false
      setOtpLength(len)
      setOtpSent(sent)
      setSandboxOtp(data.sandboxOtpPreview || '')
      setSeconds(sent ? RESEND_SECONDS : 0)
      setStatus(sent ? 'success' : 'error')
      setMessage(
        sent
          ? data.message || `OTP resent to ${email.trim()}.`
          : data.message || 'Could not send OTP. Please try again.',
      )
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Could not resend OTP right now.')
    }
  }

  const handleVerifySignupOtp = async (e) => {
    e.preventDefault()
    const code = otpDigits.join('')
    if (code.length < otpLength) {
      setStatus('error')
      setMessage(`Enter the ${otpLength}-digit verification code.`)
      return
    }
    setStatus('loading')
    setMessage('')
    try {
      await apiPost('/auth/verify-email-otp', {
        email: email.trim(),
        otp: code,
      })
      setStatus('idle')
      setMessage('')
      setSetupPin(emptyDigits(PIN_LENGTH))
      setFlow('new-setup')
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Invalid or expired OTP. Please try again.')
    }
  }

  const handleQuickSignup = async (e) => {
    e.preventDefault()
    const cleanShop = shopName.trim()
    const cleanMobile = digitsOnly(mobileNumber, 15)
    const pinCode = setupPin.join('')

    if (!cleanShop) {
      setStatus('error')
      setMessage('Enter your shop or business name.')
      return
    }
    if (cleanMobile.length < 10) {
      setStatus('error')
      setMessage('Enter a valid 10-digit mobile number.')
      return
    }
    if (pinCode.length < PIN_LENGTH) {
      setStatus('error')
      setMessage('Choose a 4-digit PIN.')
      return
    }

    setStatus('loading')
    setMessage('')
    try {
      const res = await apiPost('/auth/quick-signup', {
        email: email.trim(),
        otp: otpDigits.join(''),
        pin: pinCode,
        shopName: cleanShop,
        ownerName: cleanShop,
        mobileNumber: cleanMobile,
      })
      const token = res.data?.accessToken ?? res.data?.AccessToken
      persistAccessToken(token, rememberMe)
      setSignedInInfo({
        email: email.trim(),
        shopName: res.data?.user?.shopName || cleanShop,
      })
      setStatus('success')
      setMessage(res.message || 'Store created and signed in!')
      setFlow('signed-in')
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Could not complete signup. Please try again.')
    }
  }

  const handleExistingLogin = async (e) => {
    e.preventDefault()
    const secret = useFullPassword ? fullPassword : loginPin.join('')
    if (!useFullPassword && secret.length < PIN_LENGTH) {
      setStatus('error')
      setMessage('Enter your 4-digit PIN.')
      return
    }
    if (useFullPassword && !secret) {
      setStatus('error')
      setMessage('Enter your password.')
      return
    }

    setStatus('loading')
    setMessage('')
    try {
      const res = await apiPost('/auth/login', {
        username: email.trim(),
        password: secret,
      })
      const token = res.data?.accessToken ?? res.data?.AccessToken
      persistAccessToken(token, rememberMe)
      setSignedInInfo({
        email: email.trim(),
        shopName: res.data?.user?.shopName || res.data?.user?.companyName || '',
      })
      setStatus('success')
      setMessage(res.message || 'Signed in successfully.')
      setFlow('signed-in')
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Invalid PIN or password. Please try again.')
    }
  }

  const sendResetOtp = async () => {
    setStatus('loading')
    setMessage('')
    try {
      const res = await apiPost('/auth/forgot-password/send-otp', {
        email: email.trim(),
      })
      const data = res.data || {}
      const len = Number(data.otpLength) || DEFAULT_OTP_LENGTH
      const sent = data.sent !== false
      setResetOtpLength(len)
      setResetOtpDigits(emptyDigits(len))
      setResetSandboxOtp(data.sandboxOtpPreview || '')
      setResetSeconds(sent ? RESEND_SECONDS : 0)
      setStatus(sent ? 'success' : 'error')
      setMessage(
        data.message ||
          res.message ||
          (sent ? `Reset OTP sent to ${email.trim()}.` : 'Could not send reset OTP.'),
      )
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Could not send reset OTP right now.')
    }
  }

  const openForgotReset = () => {
    setResetOtpDigits(emptyDigits(DEFAULT_OTP_LENGTH))
    setResetPin(emptyDigits(PIN_LENGTH))
    setResetFullPassword('')
    setResetUseFullPassword(false)
    setResetSandboxOtp('')
    setFlow('forgot-reset')
    sendResetOtp()
  }

  const handleResetSubmit = async (e) => {
    e.preventDefault()
    const code = resetOtpDigits.join('')
    const newSecret = resetUseFullPassword ? resetFullPassword : resetPin.join('')

    if (code.length < resetOtpLength) {
      setStatus('error')
      setMessage(`Enter the ${resetOtpLength}-digit OTP.`)
      return
    }
    if (!resetUseFullPassword && newSecret.length < PIN_LENGTH) {
      setStatus('error')
      setMessage('Enter a new 4-digit PIN.')
      return
    }
    if (resetUseFullPassword && newSecret.length < 6) {
      setStatus('error')
      setMessage('Password must be at least 6 characters.')
      return
    }

    setStatus('loading')
    setMessage('')
    try {
      await apiPost('/auth/forgot-password/reset', {
        email: email.trim(),
        otp: code,
        newPinOrPassword: newSecret,
        confirmPinOrPassword: newSecret,
      })
      setLoginPin(emptyDigits(PIN_LENGTH))
      setFullPassword('')
      setUseFullPassword(resetUseFullPassword)
      setFlow('existing-login')
      setStatus('success')
      setMessage('PIN/password updated. Sign in with your new credentials.')
    } catch (err) {
      setStatus('error')
      setMessage(err?.message || 'Could not reset credentials. Check OTP and try again.')
    }
  }

  const prevSlide = () => {
    setSlide((s) => (s - 1 + FEATURE_SLIDES.length) % FEATURE_SLIDES.length)
  }

  const nextSlide = () => {
    setSlide((s) => (s + 1) % FEATURE_SLIDES.length)
  }

  const activeSlide = FEATURE_SLIDES[slide]
  const inputClass =
    'w-full rounded-[10px] border border-ink/15 bg-paper px-3.5 py-2.5 text-[0.92rem] text-ink outline-none transition placeholder:text-ink/35 focus:border-rust focus:ring-2 focus:ring-rust/20'

  const EmailPill = ({ note }) => (
    <div className="flex items-center justify-between gap-2 rounded-[10px] border border-ink/15 bg-ink/[0.03] px-3 py-2 text-[0.82rem]">
      <div className="flex min-w-0 items-center gap-2">
        <Mail size={14} className="shrink-0 text-rust" aria-hidden="true" />
        <span className="truncate font-medium text-ink">
          {note ? `${note} ` : ''}
          {email}
        </span>
      </div>
      <button
        type="button"
        onClick={changeEmail}
        className="shrink-0 cursor-pointer font-medium text-rust hover:underline"
      >
        Change
      </button>
    </div>
  )

  return (
    <main
      id="main"
      className="grid h-dvh grid-cols-1 overflow-y-auto bg-paper text-ink lg:grid-cols-2 lg:overflow-hidden"
    >
      {/* Left Panel: Theme-aware (dark #000000 / light #FFFFFF) */}
      <section
        aria-label="Sign in form"
        className="flex flex-col justify-between bg-paper px-6 py-5 sm:px-10 lg:h-dvh lg:overflow-hidden lg:px-12 lg:py-6"
      >
        <div className="flex shrink-0 items-center justify-between gap-3">
          <Logo className="origin-left scale-95" />
          <a
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-3 py-1.5 text-[0.78rem] font-medium text-ink/70 transition-colors hover:border-rust hover:text-rust"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            Back to home
          </a>
        </div>

        <div className="mx-auto my-auto w-full max-w-[390px] py-4 lg:py-0">
          {flow !== 'signed-in' ? (
            <>
              <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-ink">
                {flow === 'forgot-reset' ? 'Reset PIN / Password' : 'Sign in'}
              </h1>
              <p className="mt-1.5 text-[0.86rem] text-ink/60">
                {flow === 'email' && 'Enter your email to sign in or set up your store in seconds.'}
                {flow === 'new-otp' && `New email — OTP sent to ${email}`}
                {flow === 'new-setup' && 'Email verified. Complete your store setup.'}
                {flow === 'existing-login' && 'Welcome back. Enter your PIN or password.'}
                {flow === 'forgot-reset' && `Verify the OTP sent to ${email} and set a new PIN.`}
              </p>
            </>
          ) : null}

          {/* STEP 1: Email entry with automatic debounced check + submit */}
          {flow === 'email' ? (
            <form className="mt-5 grid gap-3.5" onSubmit={handleEmailSubmit} noValidate>
              <label className="grid gap-1.5">
                <span className="text-[0.8rem] font-medium text-ink/75">Email address</span>
                <div className="relative">
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    name="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (status === 'error') {
                        setStatus('idle')
                        setMessage('')
                      }
                    }}
                    placeholder="owner@yourstore.in"
                    autoFocus
                    required
                    className={`${inputClass} pr-10`}
                  />
                  {checkingEmail ? (
                    <Loader2
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-rust"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </label>

              <button
                type="submit"
                disabled={checkingEmail}
                className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkingEmail ? 'Checking email...' : 'Continue'}
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'error' ? 'text-red-500' : 'text-ink/65'
                  }`}
                >
                  {message}
                </p>
              ) : null}
            </form>
          ) : null}

          {/* STEP 2A: New Email OTP verification */}
          {flow === 'new-otp' ? (
            <form className="mt-4 grid gap-3.5" onSubmit={handleVerifySignupOtp} noValidate>
              <EmailPill />

              <div className="grid gap-1.5">
                <span className="text-[0.8rem] font-medium text-ink/75">
                  Enter {otpLength}-digit OTP
                </span>
                <DigitCodeInput
                  length={otpLength}
                  values={otpDigits}
                  onChange={setOtpDigits}
                  autoFocus
                  oneTimeCode
                  labelPrefix="OTP digit"
                />
              </div>

              {sandboxOtp ? (
                <p className="rounded-[8px] border border-rust/30 bg-rust/10 px-3 py-1.5 text-[0.78rem] text-rust">
                  Dev sandbox OTP: <span className="num font-semibold">{sandboxOtp}</span>
                </p>
              ) : null}

              {otpSent ? (
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'loading' ? 'Verifying...' : 'Verify OTP'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resendSignupOtp}
                  disabled={status === 'loading'}
                  className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === 'loading' ? 'Sending...' : 'Retry sending OTP'}
                </button>
              )}

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}

              <div className="flex items-center justify-between text-[0.8rem] text-ink/60">
                <button
                  type="button"
                  onClick={changeEmail}
                  className="cursor-pointer font-medium text-ink/70 hover:text-ink"
                >
                  Change email
                </button>
                <button
                  type="button"
                  onClick={resendSignupOtp}
                  disabled={seconds > 0 || status === 'loading'}
                  className="cursor-pointer font-medium text-rust hover:underline disabled:cursor-not-allowed disabled:text-ink/35 disabled:no-underline"
                >
                  {seconds > 0 ? `Resend in ${seconds}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          ) : null}

          {/* STEP 2B: New Email Setup (Shop Name, Mobile Number, 4-Digit PIN) */}
          {flow === 'new-setup' ? (
            <form className="mt-4 grid gap-3" onSubmit={handleQuickSignup} noValidate>
              <EmailPill />

              <label className="grid gap-1">
                <span className="text-[0.8rem] font-medium text-ink/75">Shop name</span>
                <input
                  type="text"
                  name="shopName"
                  autoComplete="organization"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Kaapi Kadaai"
                  autoFocus
                  required
                  className={inputClass}
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[0.8rem] font-medium text-ink/75">Mobile number</span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  name="mobileNumber"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(digitsOnly(e.target.value, 15))}
                  placeholder="98765 43210"
                  required
                  className={inputClass}
                />
              </label>

              <div className="grid gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[0.8rem] font-medium text-ink/75">Create 4-digit PIN</span>
                  <button
                    type="button"
                    onClick={() => setShowSetupPin((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[0.75rem] font-medium text-ink/60 hover:text-rust"
                  >
                    {showSetupPin ? (
                      <>
                        <EyeOff size={13} aria-hidden="true" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye size={13} aria-hidden="true" /> Show
                      </>
                    )}
                  </button>
                </div>
                <DigitCodeInput
                  length={PIN_LENGTH}
                  values={setupPin}
                  onChange={setSetupPin}
                  masked={!showSetupPin}
                  placeholder="•"
                  labelPrefix="Setup PIN digit"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn btn--primary mt-0.5 w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'loading' ? 'Creating store...' : 'Create store & Sign in'}
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}
            </form>
          ) : null}

          {/* STEP 3: Existing Email Login (4-Digit PIN + Full Password Toggle) */}
          {flow === 'existing-login' ? (
            <form className="mt-4 grid gap-3.5" onSubmit={handleExistingLogin} noValidate>
              <EmailPill />

              <div className="grid gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8rem] font-medium text-ink/75">
                    {useFullPassword ? 'Password' : '4-digit PIN'}
                  </span>
                  <div className="flex items-center gap-3">
                    {!useFullPassword ? (
                      <button
                        type="button"
                        onClick={() => setShowLoginPin((v) => !v)}
                        aria-label={showLoginPin ? 'Hide PIN' : 'Show PIN'}
                        className="inline-flex cursor-pointer items-center gap-1 text-[0.75rem] font-medium text-ink/60 hover:text-rust"
                      >
                        {showLoginPin ? (
                          <>
                            <EyeOff size={13} aria-hidden="true" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye size={13} aria-hidden="true" /> Show
                          </>
                        )}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setUseFullPassword((v) => !v)
                        setStatus('idle')
                        setMessage('')
                      }}
                      className="cursor-pointer text-[0.75rem] font-medium text-rust hover:underline"
                    >
                      {useFullPassword ? 'Use 4-digit PIN' : 'Use full password'}
                    </button>
                  </div>
                </div>

                {useFullPassword ? (
                  <div className="relative">
                    <input
                      type={showFullPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      name="password"
                      value={fullPassword}
                      onChange={(e) => setFullPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoFocus
                      required
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowFullPassword((v) => !v)}
                      aria-label={showFullPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-ink/55 transition-colors hover:text-ink"
                    >
                      {showFullPassword ? (
                        <EyeOff size={16} aria-hidden="true" />
                      ) : (
                        <Eye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                ) : (
                  <DigitCodeInput
                    length={PIN_LENGTH}
                    values={loginPin}
                    onChange={setLoginPin}
                    masked={!showLoginPin}
                    autoFocus
                    placeholder="•"
                    labelPrefix="PIN digit"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-[0.8rem]">
                <label className="inline-flex cursor-pointer items-center gap-2 text-ink/70">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-ink/25 accent-rust"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={openForgotReset}
                  className="cursor-pointer font-medium text-rust underline-offset-2 transition-colors hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'loading' ? 'Signing in...' : 'Sign in'}
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}
            </form>
          ) : null}

          {/* STEP 4: Forgot Password / PIN via OTP */}
          {flow === 'forgot-reset' ? (
            <form className="mt-4 grid gap-3" onSubmit={handleResetSubmit} noValidate>
              <div className="grid gap-1">
                <span className="text-[0.8rem] font-medium text-ink/75">
                  {resetOtpLength}-digit OTP
                </span>
                <DigitCodeInput
                  length={resetOtpLength}
                  values={resetOtpDigits}
                  onChange={setResetOtpDigits}
                  autoFocus
                  oneTimeCode
                  labelPrefix="Reset OTP digit"
                />
              </div>

              {resetSandboxOtp ? (
                <p className="rounded-[8px] border border-rust/30 bg-rust/10 px-3 py-1.5 text-[0.78rem] text-rust">
                  Dev sandbox OTP: <span className="num font-semibold">{resetSandboxOtp}</span>
                </p>
              ) : null}

              <div className="grid gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8rem] font-medium text-ink/75">
                    {resetUseFullPassword ? 'New password' : 'New 4-digit PIN'}
                  </span>
                  <div className="flex items-center gap-3">
                    {!resetUseFullPassword ? (
                      <button
                        type="button"
                        onClick={() => setShowResetPin((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[0.75rem] font-medium text-ink/60 hover:text-rust"
                      >
                        {showResetPin ? (
                          <>
                            <EyeOff size={13} aria-hidden="true" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye size={13} aria-hidden="true" /> Show
                          </>
                        )}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setResetUseFullPassword((v) => !v)
                        setStatus('idle')
                        setMessage('')
                      }}
                      className="cursor-pointer text-[0.75rem] font-medium text-rust hover:underline"
                    >
                      {resetUseFullPassword ? 'Use 4-digit PIN' : 'Use full password'}
                    </button>
                  </div>
                </div>

                {resetUseFullPassword ? (
                  <div className="relative">
                    <input
                      type={showResetFullPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      name="newPassword"
                      value={resetFullPassword}
                      onChange={(e) => setResetFullPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetFullPassword((v) => !v)}
                      aria-label={showResetFullPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-ink/55 transition-colors hover:text-ink"
                    >
                      {showResetFullPassword ? (
                        <EyeOff size={16} aria-hidden="true" />
                      ) : (
                        <Eye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                ) : (
                  <DigitCodeInput
                    length={PIN_LENGTH}
                    values={resetPin}
                    onChange={setResetPin}
                    masked={!showResetPin}
                    placeholder="•"
                    labelPrefix="New PIN digit"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn btn--primary mt-0.5 w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'loading' ? 'Resetting...' : 'Confirm & Reset'}
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}

              <div className="flex items-center justify-between text-[0.8rem] text-ink/60">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle')
                    setMessage('')
                    setFlow('existing-login')
                  }}
                  className="cursor-pointer font-medium text-ink/70 hover:text-ink"
                >
                  Back to sign in
                </button>
                <button
                  type="button"
                  onClick={sendResetOtp}
                  disabled={resetSeconds > 0 || status === 'loading'}
                  className="cursor-pointer font-medium text-rust hover:underline disabled:cursor-not-allowed disabled:text-ink/35 disabled:no-underline"
                >
                  {resetSeconds > 0 ? `Resend in ${resetSeconds}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          ) : null}

          {/* Signed-in state */}
          {flow === 'signed-in' ? (
            <div className="grid gap-4 rounded-[14px] border border-rust/30 bg-rust/[0.06] p-5">
              <div className="flex items-center gap-2.5 text-rust">
                <CheckCircle2 size={22} aria-hidden="true" />
                <span className="font-display text-[1.15rem] font-semibold text-ink">
                  You&apos;re signed in
                </span>
              </div>
              <div className="grid gap-1 text-[0.86rem] text-ink/75">
                {signedInInfo.shopName ? (
                  <p>
                    Store: <span className="font-semibold text-ink">{signedInInfo.shopName}</span>
                  </p>
                ) : null}
                <p>
                  Account: <span className="font-medium text-ink">{signedInInfo.email}</span>
                </p>
                {message ? <p className="mt-1 text-rust">{message}</p> : null}
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href="/"
                  className="btn btn--primary flex-1 !rounded-[10px] !py-2.5 text-center !text-[0.86rem] !font-semibold"
                >
                  Go to home
                </a>
                <button
                  type="button"
                  onClick={changeEmail}
                  className="cursor-pointer rounded-[10px] border border-ink/15 bg-paper px-4 py-2.5 text-[0.86rem] font-medium text-ink transition-colors hover:border-rust"
                >
                  Switch account
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="hidden shrink-0 text-[0.72rem] text-ink/45 lg:block">
          GST-ready billing · Offline sync · UPI settlement
        </div>
      </section>

      {/* Right Panel: PeakyBiller Green + Black POS Showcase */}
      <section
        aria-label="PeakyBiller POS highlights"
        className="relative hidden h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-[#031F11] via-[#063E22] to-[#007A3D] px-10 py-6 text-white lg:flex"
      >
        {/* Soft curved translucent arc circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-[32rem] w-[32rem] rounded-full border border-[#00E06E]/20 bg-[#00E06E]/[0.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -left-24 h-[34rem] w-[34rem] rounded-full border border-[#00E06E]/20 bg-[#00E06E]/[0.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00E06E]/20 blur-3xl"
        />

        {/* Top centered Support link */}
        <div className="relative z-10 flex justify-center">
          <a
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.85rem] font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-[#00E06E]"
          >
            <Headphones size={16} aria-hidden="true" />
            Support
          </a>
        </div>

        {/* Center showcase card area */}
        <div className="relative z-10 mx-auto w-full max-w-[460px] py-2">
          {/* Main white card */}
          <div className="relative z-10 w-[84%] rounded-2xl bg-white p-6 text-[#0A0A0A] shadow-2xl">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#00A34E]">
              PeakyBiller Counter
            </p>
            <h2 className="mt-2 font-display text-[1.45rem] font-semibold leading-[1.15] tracking-tight text-[#0A0A0A]">
              Bill every counter faster
            </h2>
            <p className="mt-2.5 max-w-[17rem] text-[0.82rem] leading-relaxed text-[#0A0A0A]/65">
              GST invoices, thermal receipts, and UPI payments in seconds — online or offline.
            </p>
            <a
              href="/#product"
              className="mt-4 inline-flex items-center rounded-full bg-[#00A34E] px-5 py-2 text-[0.8rem] font-medium text-white transition-colors hover:bg-[#0A7A41]"
            >
              Learn more
            </a>
          </div>

          {/* Overlapping tilted dark card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-5 z-20 w-[198px] rotate-[7deg] rounded-2xl border border-[#00E06E]/30 bg-gradient-to-br from-[#050505] via-[#072616] to-[#02120A] p-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between text-[0.62rem] font-medium tracking-wider text-white/75">
              <span>PeakyBiller POS</span>
              <span className="rounded bg-[#00E06E]/15 px-1.5 py-0.5 text-[0.58rem] text-[#00E06E]">
                COUNTER • 01
              </span>
            </div>
            <div className="mt-6">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#00E06E]">
                UPI &amp; GST READY
              </p>
              <p className="num mt-1 text-[0.9rem] font-semibold tracking-tight text-white">
                ₹652.00 · Paid
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-2.5 text-[0.62rem] text-white/65">
              <span className="num">INV-2026-0042</span>
              <span>3.1s</span>
            </div>
          </div>

          {/* Bottom-right overlapping white stat pill */}
          <div className="relative z-30 -mt-5 ml-auto mr-1 flex w-fit items-center gap-3 rounded-xl border border-black/5 bg-white px-4 py-2.5 text-[#0A0A0A] shadow-xl">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#00E06E]/15 text-[#00A34E]">
              <BarChart3 size={18} aria-hidden="true" />
            </span>
            <div className="counter-pill-copy">
              <p className="text-[0.68rem] font-medium text-[#0A0A0A]/60">Today&apos;s Counter</p>
              <p className="num text-[0.98rem] font-semibold leading-tight text-[#0A0A0A]">
                ₹48,250.00
              </p>
            </div>
          </div>
        </div>

        {/* Bottom centered Interactive Feature Carousel */}
        <div className="relative z-10 mx-auto w-full max-w-[440px] text-center">
          <h3 className="font-display text-[1.15rem] font-semibold tracking-tight text-white">
            {activeSlide.title}
          </h3>
          <p className="mt-1.5 min-h-[2.6rem] text-[0.82rem] leading-relaxed text-white/80">
            {activeSlide.body}
          </p>

          <div className="mt-3 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous highlight"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/25 text-white/85 transition-colors hover:border-[#00E06E] hover:bg-white/10 hover:text-[#00E06E]"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              {FEATURE_SLIDES.map((item, i) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setSlide(i)}
                  aria-label={`Show slide ${i + 1}: ${item.title}`}
                  aria-pressed={i === slide}
                  className={`h-2 cursor-pointer rounded-full transition-all ${
                    i === slide ? 'w-6 bg-[#00E06E]' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next highlight"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-white/25 text-white/85 transition-colors hover:border-[#00E06E] hover:bg-white/10 hover:text-[#00E06E]"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
