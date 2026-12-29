'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, LoaderCircle, ShieldCheck, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  onClose: () => void
  productId: string
  productName?: string
}

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

function validatePHPhone(v: string) {
  return /^(09|\+639)\d{9}$/.test(v.replace(/\s/g, ''))
}

export function CheckoutModal({ open, onClose, productId, productName }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setError('')
      setTimeout(() => nameRef.current?.focus(), 80)
    }
  }, [open])

  // close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('Pakiusap ilagay ang iyong pangalan.')
    if (!validatePHPhone(phone)) return setError('Ilagay ang tamang numero (e.g. 09171234567).')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Ilagay ang tamang email address.')

    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: productId, name: name.trim(), phone: phone.trim(), email: email.trim() }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || typeof data?.checkoutUrl !== 'string') {
        setError(data?.message ?? 'Hindi ma-start ang checkout. Subukan ulit.')
        setLoading(false)
        return
      }
      window.location.assign(data.checkoutUrl)
    } catch {
      setError('Walang koneksyon. I-check ang internet at subukan ulit.')
      setLoading(false)
    }
  }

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
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Checkout form"
            className="fixed inset-x-3 bottom-3 z-[61] mx-auto max-w-md rounded-3xl border border-ink/10 bg-paper shadow-[0_32px_80px_-24px_rgba(16,36,29,0.45)] sm:inset-x-auto sm:left-1/2 sm:bottom-auto sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4 border-b border-ink/8">
              <div>
                <p className="text-[0.65rem] font-semibold uppercase tracking-widest text-primary mb-1">Secure Checkout</p>
                <h2 className="font-serif text-[1.35rem] leading-tight text-ink">
                  {productName ?? 'Kumpletuhin ang order'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-ink/15 text-muted-foreground hover:bg-ink/5 transition-colors"
                aria-label="Close"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Buong Pangalan <span className="text-destructive">*</span>
                </label>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Juan dela Cruz"
                  className="w-full rounded-xl border border-ink/15 bg-secondary/40 px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition"
                  required
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Numero ng Telepono <span className="text-destructive">*</span>
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09171234567"
                  type="tel"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-ink/15 bg-secondary/40 px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition"
                  required
                  autoComplete="tel"
                />
                <p className="mt-1 text-[0.68rem] text-muted-foreground">Format: 09XXXXXXXXX o +639XXXXXXXXX</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Email Address <span className="text-destructive">*</span>
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="juan@email.com"
                  type="email"
                  className="w-full rounded-xl border border-ink/15 bg-secondary/40 px-4 py-3 text-sm text-ink placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition"
                  required
                  autoComplete="email"
                />
                <p className="mt-1 text-[0.68rem] text-muted-foreground">Dito ipapadala ang download link pagkatapos bayaran.</p>
              </div>

              {error && (
                <p className="rounded-xl bg-destructive/8 border border-destructive/20 px-4 py-2.5 text-sm text-destructive">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  'w-full inline-flex items-center justify-center gap-2 rounded-full min-h-[3.25rem] px-6 font-semibold text-[0.95rem] transition-all',
                  'bg-primary text-primary-foreground shadow-[0_14px_34px_-16px_rgba(36,71,224,0.85)] hover:bg-primary/90 disabled:opacity-70 disabled:cursor-wait',
                )}
              >
                {loading
                  ? <><LoaderCircle className="size-4 animate-spin" aria-hidden /> <span>Naglo-load…</span></>
                  : <><ArrowUpRight className="size-[1.1em]" aria-hidden /> <span>Magbayad na</span></>
                }
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[0.7rem] text-muted-foreground">
                <ShieldCheck className="size-3.5 text-primary shrink-0" aria-hidden />
                <span>GCash · Maya · QR Ph · Card · Secured by PayMongo</span>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
