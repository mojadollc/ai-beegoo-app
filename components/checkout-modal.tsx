'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, type Transition } from 'framer-motion'
import { X, LoaderCircle, ShieldCheck, ArrowUpRight, User, Phone, Mail, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  onClose: () => void
  productId: string
  productName?: string
  productPrice?: number
  checkoutEndpoint?: string
  extraPayload?: Record<string, unknown>
  successRedirect?: string
}

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

const PAYMENT_ICONS = ['GCash', 'Maya', 'QR Ph', 'Card']

// Only allow digits, auto-prefix "09"
function sanitizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('639')) return '0' + digits.slice(2)
  if (digits.startsWith('9') && !digits.startsWith('09')) return '0' + digits
  return digits.slice(0, 11)
}

function validatePHPhone(v: string) {
  return /^09\d{9}$/.test(v)
}

function FieldIcon({ icon: Icon, active }: { icon: React.ElementType; active: boolean }) {
  return (
    <motion.div
      animate={{ color: active ? 'rgb(var(--color-primary))' : 'rgb(var(--color-muted-foreground))' }}
      transition={{ duration: 0.2 }}
      className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
    >
      <Icon className="size-4" aria-hidden />
    </motion.div>
  )
}

export function CheckoutModal({ open, onClose, productId, productName, productPrice, checkoutEndpoint = '/api/checkout', extraPayload, successRedirect }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [focused, setFocused] = useState<string | null>(null)
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Reset on open
  useEffect(() => {
    if (open) {
      setName(''); setPhone(''); setEmail('')
      setError(''); setTouched({}); setFocused(null)
      setTimeout(() => nameRef.current?.focus(), 120)
    }
  }, [open])

  // Lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  // Escape key
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const sanitized = sanitizePhone(e.target.value)
    setPhone(sanitized)
  }

  // Field-level validation
  const nameError = touched.name && !name.trim() ? 'Ilagay ang iyong pangalan.' : ''
  const phoneError = touched.phone && phone && !validatePHPhone(phone) ? 'Format: 09XXXXXXXXX (11 digits)' : ''
  const emailError = touched.email && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Ilagay ang tamang email.' : ''

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched({ name: true, phone: true, email: true })

    if (!name.trim()) { setError('Ilagay ang iyong buong pangalan.'); return }
    if (!validatePHPhone(phone)) { setError('Ilagay ang tamang numero (09XXXXXXXXX).'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Ilagay ang tamang email address.'); return }

    setError('')
    setLoading(true)

    try {
      const res = await fetch(checkoutEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: productId, name: name.trim(), phone: phone.trim(), email: email.trim(), ...extraPayload }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || typeof data?.checkoutUrl !== 'string') {
        setError(data?.message ?? 'Hindi ma-start ang checkout. Subukan ulit.')
        setLoading(false)
        return
      }
      // Store successRedirect so thank-you page can forward user after payment
      if (successRedirect) sessionStorage.setItem('mc_redirect', successRedirect)
      window.location.assign(data.checkoutUrl)
    } catch {
      setError('Walang koneksyon. I-check ang internet at subukan ulit.')
      setLoading(false)
    }
  }

  const fields = [
    {
      key: 'name',
      label: 'Buong Pangalan',
      icon: User,
      value: name,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value),
      placeholder: 'Juan dela Cruz',
      type: 'text',
      inputMode: undefined as React.HTMLAttributes<HTMLInputElement>['inputMode'],
      autoComplete: 'name',
      hint: '',
      fieldError: nameError,
      ref: nameRef,
    },
    {
      key: 'phone',
      label: 'Numero ng Telepono',
      icon: Phone,
      value: phone,
      onChange: handlePhoneChange,
      placeholder: '09171234567',
      type: 'tel',
      inputMode: 'numeric' as React.HTMLAttributes<HTMLInputElement>['inputMode'],
      autoComplete: 'tel',
      hint: 'Dapat magsimula sa 09 · 11 digits',
      fieldError: phoneError,
      ref: undefined,
    },
    {
      key: 'email',
      label: 'Email Address',
      icon: Mail,
      value: email,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value),
      placeholder: 'juan@email.com',
      type: 'email',
      inputMode: 'email' as React.HTMLAttributes<HTMLInputElement>['inputMode'],
      autoComplete: 'email',
      hint: 'Dito ipapadala ang download link.',
      fieldError: emailError,
      ref: undefined,
    },
  ]

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-ink/70 backdrop-blur-md"
            onClick={onClose}
            aria-hidden
          />

          {/* Modal — slides up from bottom on mobile, centered on desktop */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ duration: 0.38, ease: EASE } satisfies Transition}
            role="dialog"
            aria-modal="true"
            aria-label="Checkout form"
            className="fixed inset-x-0 bottom-0 z-[61] flex flex-col sm:inset-0 sm:items-center sm:justify-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, delay: 0.05, ease: EASE } satisfies Transition}
              className="relative w-full sm:max-w-md flex flex-col bg-paper rounded-t-[2rem] sm:rounded-[2rem] shadow-[0_-24px_80px_-16px_rgba(16,36,29,0.5)] sm:shadow-[0_32px_80px_-24px_rgba(16,36,29,0.5)] max-h-[92dvh] sm:max-h-[90vh]"
            >
              {/* Drag handle (mobile) */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden" aria-hidden>
                <div className="w-10 h-1 rounded-full bg-ink/15" />
              </div>

              {/* Header — sticky */}
              <div className="flex items-start justify-between gap-3 px-6 pt-4 pb-4 border-b border-ink/8 shrink-0">
                <div className="flex-1 min-w-0">
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-primary mb-1"
                  >
                    🔒 Secure Checkout
                  </motion.p>
                  <motion.h2
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="font-serif text-[1.25rem] leading-tight text-ink truncate"
                  >
                    {productName ?? 'Kumpletuhin ang order'}
                  </motion.h2>
                  {productPrice && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.22 }}
                      className="text-[0.75rem] font-semibold text-primary mt-0.5"
                    >
                      ₱{productPrice.toLocaleString('en-PH')}
                    </motion.p>
                  )}
                </div>
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/15 text-muted-foreground hover:bg-ink/5 hover:text-ink transition-colors"
                  aria-label="Close"
                >
                  <X className="size-4" aria-hidden />
                </motion.button>
              </div>

              {/* Scrollable body */}
              <div ref={scrollRef} className="overflow-y-auto overscroll-contain flex-1 px-6 py-5 space-y-4">

                {/* Fields */}
                {fields.map((field, i) => (
                  <motion.div
                    key={field.key}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.07, duration: 0.4, ease: EASE } satisfies Transition}
                  >
                    <label className="block text-xs font-semibold text-ink mb-1.5">
                      {field.label} <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <FieldIcon icon={field.icon} active={focused === field.key} />
                      <motion.input
                        ref={field.ref as React.RefObject<HTMLInputElement>}
                        value={field.value}
                        onChange={field.onChange}
                        onFocus={() => setFocused(field.key)}
                        onBlur={() => { setFocused(null); setTouched((t) => ({ ...t, [field.key]: true })) }}
                        placeholder={field.placeholder}
                        type={field.type}
                        inputMode={field.inputMode}
                        autoComplete={field.autoComplete}
                        animate={{
                          borderColor: field.fieldError
                            ? 'rgb(239 68 68 / 0.6)'
                            : focused === field.key
                            ? 'rgb(var(--color-primary) / 0.5)'
                            : 'rgb(var(--color-ink) / 0.15)',
                          boxShadow: focused === field.key
                            ? '0 0 0 3px rgb(var(--color-primary) / 0.12)'
                            : '0 0 0 0px transparent',
                        }}
                        transition={{ duration: 0.2 }}
                        className="w-full rounded-xl border bg-secondary/40 pl-11 pr-4 py-3.5 text-sm text-ink placeholder:text-muted-foreground focus:outline-none transition-colors"
                        required
                      />
                      {/* Valid checkmark */}
                      <AnimatePresence>
                        {field.key === 'name' && name.trim().length > 1 && (
                          <motion.div key="ok-name" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}
                            className="absolute right-3 top-1/2 -translate-y-1/2">
                            <CheckCircle2 className="size-4 text-emerald-500" />
                          </motion.div>
                        )}
                        {field.key === 'phone' && validatePHPhone(phone) && (
                          <motion.div key="ok-phone" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}
                            className="absolute right-3 top-1/2 -translate-y-1/2">
                            <CheckCircle2 className="size-4 text-emerald-500" />
                          </motion.div>
                        )}
                        {field.key === 'email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                          <motion.div key="ok-email" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}
                            className="absolute right-3 top-1/2 -translate-y-1/2">
                            <CheckCircle2 className="size-4 text-emerald-500" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Inline field error */}
                    <AnimatePresence>
                      {field.fieldError && (
                        <motion.p key="err" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}
                          className="mt-1 text-[0.7rem] text-destructive overflow-hidden">
                          {field.fieldError}
                        </motion.p>
                      )}
                    </AnimatePresence>

                    {field.hint && !field.fieldError && (
                      <p className="mt-1 text-[0.68rem] text-muted-foreground">{field.hint}</p>
                    )}
                  </motion.div>
                ))}

                {/* Submit error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      key="submit-error"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-xl bg-destructive/8 border border-destructive/20 px-4 py-3 text-sm text-destructive flex items-start gap-2"
                    >
                      <span className="mt-0.5 shrink-0">⚠️</span>
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit button */}
                <motion.button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  whileHover={loading ? {} : { scale: 1.02, y: -1 }}
                  whileTap={loading ? {} : { scale: 0.98 }}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.4 } satisfies Transition}
                  className={cn(
                    'w-full inline-flex items-center justify-center gap-2.5 rounded-full min-h-[3.25rem] px-6 font-semibold text-[0.95rem] transition-all',
                    'bg-primary text-primary-foreground shadow-[0_14px_34px_-16px_rgba(36,71,224,0.85)] hover:bg-primary/90 disabled:opacity-70 disabled:cursor-wait',
                  )}
                >
                  <AnimatePresence mode="wait">
                    {loading ? (
                      <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2">
                        <LoaderCircle className="size-4 animate-spin" aria-hidden />
                        <span>Naglo-load…</span>
                      </motion.span>
                    ) : (
                      <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center gap-2">
                        <ArrowUpRight className="size-[1.1em]" aria-hidden />
                        <span>Magbayad na</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                {/* Payment methods */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className="pb-2"
                >
                  <div className="flex items-center justify-center gap-1.5 text-[0.68rem] text-muted-foreground mb-2">
                    <ShieldCheck className="size-3.5 text-primary shrink-0" aria-hidden />
                    <span>Secured by PayMongo</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {PAYMENT_ICONS.map((m, i) => (
                      <motion.span
                        key={m}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.05, type: 'spring', bounce: 0.4 }}
                        className="rounded-full border border-ink/10 bg-secondary/50 px-3 py-1 text-[0.68rem] font-medium text-ink"
                      >
                        {m}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
