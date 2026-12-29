'use client'

import Image from 'next/image'
import { BookOpen, ShieldCheck, Zap, ChevronRight } from 'lucide-react'
import { motion, useMotionValue, useSpring, AnimatePresence, type Transition } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { MagneticWrap, PulseGlow, SplitReveal } from '@/components/motion'
import { formatPeso } from '@/lib/storefront-types'
import type { StorefrontProduct, StorefrontBundle } from '@/lib/storefront-types'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

type Props = { products: StorefrontProduct[]; bundle: StorefrontBundle | null }

function rise(delay: number) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: EASE } satisfies Transition,
  }
}

function MouseOrb() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 60, damping: 20 })
  const sy = useSpring(y, { stiffness: 60, damping: 20 })
  useEffect(() => {
    function move(e: MouseEvent) { x.set(e.clientX); y.set(e.clientY) }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [x, y])
  return (
    <motion.div
      style={{ left: sx, top: sy, translateX: '-50%', translateY: '-50%' }}
      className="pointer-events-none fixed z-0 h-[320px] w-[320px] rounded-full bg-primary/5 blur-[80px]"
      aria-hidden
    />
  )
}

function Counter({ to, delay = 0 }: { to: number; delay?: number }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => {
      let start = 0
      const step = Math.ceil(to / 40)
      const id = setInterval(() => {
        start = Math.min(start + step, to)
        setVal(start)
        if (start >= to) clearInterval(id)
      }, 30)
      return () => clearInterval(id)
    }, delay * 1000)
    return () => clearTimeout(t)
  }, [to, delay])
  return <>{val}</>
}

function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const srx = useSpring(rx, { stiffness: 200, damping: 30 })
  const sry = useSpring(ry, { stiffness: 200, damping: 30 })
  function onMove(e: React.MouseEvent) {
    const el = ref.current
    if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    rx.set(((e.clientY - top) / height - 0.5) * -12)
    ry.set(((e.clientX - left) / width - 0.5) * 12)
  }
  function onLeave() { rx.set(0); ry.set(0) }
  return (
    <motion.div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 800 }} className={className}>
      {children}
    </motion.div>
  )
}

function BookShowcase({ products, bundle }: Props) {
  const sorted = [...products].sort((a, b) => a.price - b.price)
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (sorted.length === 0) return
    const id = setInterval(() => setActive((p) => (p + 1) % sorted.length), 3500)
    return () => clearInterval(id)
  }, [sorted.length])

  const book = sorted[active] ?? null
  if (!book) return null

  return (
    <div className="relative flex flex-col items-center gap-6">
      <TiltCard className="relative w-full max-w-[340px] mx-auto">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink shadow-[0_48px_96px_-32px_rgba(16,36,29,0.8)]">
          <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-coral/10" aria-hidden />
          <div className="blueprint absolute inset-0 opacity-60" aria-hidden />
          {[...Array(8)].map((_, i) => (
            <motion.div key={i} className="absolute size-1 rounded-full bg-sage/30"
              style={{ left: `${15 + (i * 11) % 70}%`, top: `${10 + (i * 17) % 80}%` }}
              animate={{ y: [0, -8, 0], opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2.5 + i * 0.3, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
              aria-hidden />
          ))}

          <div className="relative z-10 p-7">
            <motion.div key={`tag-${active}`} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }} className="flex items-center justify-between mb-5">
              <span className="rounded-full border border-sage/20 bg-sage/10 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-sage">
                {book.tag || 'Ebook'}
              </span>
              <span className="text-sage/50 text-xs font-mono">{book.index} / {String(sorted.length).padStart(2, '0')}</span>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div key={`cover-${active}`}
                initial={{ opacity: 0, scale: 0.88, rotateY: -15 }} animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={{ opacity: 0, scale: 0.92, rotateY: 15 }} transition={{ duration: 0.5, ease: EASE }}
                className="mx-auto w-32 overflow-hidden rounded-lg shadow-[0_20px_48px_rgba(0,0,0,0.6)]"
                style={{ transformPerspective: 600 }}>
                <Image src={book.cover} alt={book.name} width={900} height={1273} sizes="128px" className="h-auto w-full" />
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div key={`info-${active}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, delay: 0.1 }} className="mt-5 text-center">
                {book.tagline && <p className="text-sage/60 text-[0.65rem] uppercase tracking-widest mb-1">{book.tagline}</p>}
                <p className="text-paper font-semibold text-[0.95rem] leading-snug">{book.name}</p>
                {(book.pages > 0 || book.prompts > 0) && (
                  <p className="text-sage/50 text-[0.65rem] mt-1">
                    {book.pages > 0 && `${book.pages} pages`}{book.pages > 0 && book.prompts > 0 && ' · '}{book.prompts > 0 && `${book.prompts} prompts`}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-center gap-2">
                  <span className="font-serif text-[1.8rem] leading-none text-paper">{formatPeso(book.price)}</span>
                  {book.compareAtPrice > book.price && (
                    <span className="text-sage/40 text-sm line-through">{formatPeso(book.compareAtPrice)}</span>
                  )}
                </div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="mt-4">
                  <CheckoutButton label={`Bilhin — ${formatPeso(book.price)}`} productId={book.id} productName={book.name} variant="paper" size="md" className="w-full" />
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {bundle && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                className="mt-4 rounded-xl border border-sage/15 bg-white/5 px-3 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[0.6rem] text-sage/50 uppercase tracking-wide">Lahat ng {bundle.products.length} ebooks</p>
                  <p className="text-paper text-xs font-semibold">{formatPeso(bundle.price)}{' '}
                    <span className="text-sage/40 font-normal line-through text-[0.65rem]">{formatPeso(bundle.compareAtPrice)}</span>
                  </p>
                </div>
                <CheckoutButton label="Bundle" productId={bundle.id} productName={bundle.name} variant="outline" size="md"
                  className="!min-h-0 !px-3 !py-1.5 !text-xs !rounded-lg border-sage/30 text-sage hover:bg-white/10"
                  icon={<Zap className="size-3" />} />
              </motion.div>
            )}
          </div>
        </div>
      </TiltCard>

      {/* Dot nav */}
      <div className="flex items-center gap-2">
        {sorted.map((b, i) => (
          <button key={b.id} onClick={() => setActive(i)} aria-label={b.name} className="group relative">
            <motion.div
              animate={{ width: i === active ? 24 : 8, backgroundColor: i === active ? 'rgb(var(--color-primary))' : 'rgba(var(--color-ink),0.2)' }}
              transition={{ duration: 0.3 }} className="h-2 rounded-full" />
          </button>
        ))}
      </div>

      {/* Thumbnail strip */}
      <div className="flex items-center gap-2">
        {sorted.map((b, i) => (
          <motion.button key={b.id} onClick={() => setActive(i)}
            whileHover={{ scale: 1.1, y: -2 }} whileTap={{ scale: 0.95 }}
            animate={{ opacity: i === active ? 1 : 0.45, scale: i === active ? 1.08 : 1 }}
            transition={{ duration: 0.25 }} className="w-10 overflow-hidden rounded-md shadow-md" aria-label={b.name}>
            <Image src={b.cover} alt={b.name} width={80} height={113} className="h-auto w-full" />
          </motion.button>
        ))}
      </div>
    </div>
  )
}

export function Hero({ products, bundle }: Props) {
  const cheapest = [...products].sort((a, b) => a.price - b.price)[0] ?? null
  const totalPages = bundle?.totalPages ?? products.reduce((s, p) => s + p.pages, 0)
  const totalPrompts = bundle?.totalPrompts ?? products.reduce((s, p) => s + p.prompts, 0)

  return (
    <section className="relative overflow-hidden border-b border-ink/10">
      <MouseOrb />
      <PulseGlow className="left-[-15%] top-[-25%] h-[600px] w-[600px] bg-primary/10" />
      <PulseGlow className="right-[-10%] bottom-[-15%] h-[500px] w-[500px] bg-coral/8" />
      <PulseGlow className="left-[40%] top-[50%] h-[300px] w-[300px] bg-sage/6" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {[...Array(5)].map((_, i) => (
          <motion.div key={i} className="absolute h-px w-full bg-gradient-to-r from-transparent via-ink/5 to-transparent"
            style={{ top: `${15 + i * 18}%` }}
            animate={{ opacity: [0, 0.6, 0], x: ['-100%', '100%'] }}
            transition={{ duration: 6 + i, repeat: Infinity, delay: i * 1.2, ease: 'linear' }} />
        ))}
      </div>

      <div className="wrap grid gap-12 pb-16 pt-12 md:pb-24 md:pt-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
        <div>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: EASE }} className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">Beegoo AI · {products.length} ebook{products.length !== 1 ? 's' : ''}</p>
            {cheapest && (
              <motion.span initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, type: 'spring', bounce: 0.6 }}
                className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[0.65rem] font-semibold text-primary">
                Starts at {formatPeso(cheapest.price)}
              </motion.span>
            )}
          </motion.div>

          <motion.h1 {...rise(0.1)}
            className="mt-5 text-balance font-serif text-[clamp(2.6rem,7.5vw,5.2rem)] font-normal leading-[0.92] tracking-[-0.03em] text-ink">
            Ang AI skills library para sa{' '}
            <SplitReveal text="tunay na trabaho." delay={0.5} className="italic text-primary" />
          </motion.h1>

          <motion.p {...rise(0.2)} className="mt-5 max-w-[32rem] text-[1.05rem] leading-relaxed text-muted-foreground sm:text-lg">
            Mula sa basic hanggang advanced techniques, matututunan mo kung paano gumawa ng powerful prompts, makatipid ng oras, mapabilis ang trabaho, at makabuo ng professional-quality outputs gamit ang AI.
          </motion.p>

          <motion.ul className="mt-5 space-y-2">
            {[
              'Matutong gumawa ng effective AI prompts.',
              'Makakuha ng mas accurate at quality na results.',
              'Matutunan ang advanced AI techniques.',
              'Gumawa ng repeatable AI workflows.',
              'Magamit ang AI para sa negosyo, trabaho, at personal projects.',
            ].map((text, i) => (
              <motion.li key={text} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.09, ease: EASE } satisfies Transition}
                className="flex items-start gap-2.5">
                <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.4, delay: 0.35 + i * 0.09, type: 'spring', bounce: 0.55 } satisfies Transition}
                  className="mt-[0.15rem] flex size-[1.15rem] shrink-0 items-center justify-center rounded-full bg-primary/12 text-[0.62rem] font-bold text-primary"
                  aria-hidden>✓</motion.span>
                <span className="text-[0.9rem] leading-snug text-muted-foreground">{text}</span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div {...rise(0.75)} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            {[
              { to: products.length, label: 'ebooks', suffix: '' },
              { to: totalPages, label: 'pages', suffix: '+' },
              { to: totalPrompts, label: 'prompts', suffix: '+' },
            ].map((s, i) => (
              <div key={s.label} className="flex items-baseline gap-1.5">
                {i > 0 && <span className="text-ink/20 select-none">·</span>}
                <span className="font-serif text-[1.6rem] leading-none tracking-tight text-ink">
                  <Counter to={s.to} delay={0.8 + i * 0.1} />{s.suffix}
                </span>
                <span className="text-sm text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </motion.div>

          <motion.div {...rise(0.82)} className="mt-6 space-y-4">
            {cheapest && (
              <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                <div>
                  <p className="eyebrow text-muted-foreground mb-1">Magsimula sa</p>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif text-[2.8rem] leading-none tracking-[-0.025em] text-ink">
                      {formatPeso(cheapest.price)}
                    </span>
                    {cheapest.compareAtPrice > cheapest.price && (
                      <span className="pb-1 text-base text-muted-foreground line-through decoration-coral/70 decoration-2">
                        {formatPeso(cheapest.compareAtPrice)}
                      </span>
                    )}
                    {cheapest.compareAtPrice > cheapest.price && (
                      <motion.span initial={{ opacity: 0, scale: 0.7, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ delay: 1, type: 'spring', bounce: 0.5 }}
                        className="mb-1 inline-flex rounded-full bg-coral/12 px-3 py-1 text-xs font-semibold text-coral">
                        Save {formatPeso(cheapest.compareAtPrice - cheapest.price)}
                      </motion.span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {cheapest && (
                <MagneticWrap>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <CheckoutButton label={`${cheapest.name} · ${formatPeso(cheapest.price)}`}
                      productId={cheapest.id} productName={cheapest.name}
                      variant="primary" size="lg" className="w-full sm:w-auto" />
                  </motion.div>
                </MagneticWrap>
              )}
              <MagneticWrap>
                <motion.a href="#catalog" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-ink/5">
                  <BookOpen aria-hidden="true" className="size-[18px]" />
                  Browse all ebooks
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </motion.a>
              </MagneticWrap>
            </div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="size-4 text-primary" />
              <span>GCash · Maya · QR Ph · Card</span>
              <span aria-hidden="true" className="text-ink/20">·</span>
              <span>Instant download · one-time payment</span>
            </motion.div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: EASE }}
          className="mx-auto w-full max-w-[400px] lg:max-w-none">
          <BookShowcase products={products} bundle={bundle} />
        </motion.div>
      </div>
    </section>
  )
}
