'use client'

import { useRef, useEffect, useState, ReactNode } from 'react'
import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
  Variants,
  type Transition,
} from 'framer-motion'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

// ─── Fade + slide up on scroll ────────────────────────────────────────────────
export function Reveal({
  children, delay = 0, duration = 0.6, y = 28, className,
}: {
  children: ReactNode; delay?: number; duration?: number; y?: number; className?: string
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px 0px' })
  const t: Transition = { duration, delay, ease: EASE }
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={t} className={className}>
      {children}
    </motion.div>
  )
}

// ─── Staggered children reveal ────────────────────────────────────────────────
const staggerContainer: Variants = {
  hidden: {},
  show: (stagger = 0.1) => ({ transition: { staggerChildren: stagger } }),
}
const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
}

export function StaggerReveal({
  children, stagger = 0.1, className,
}: {
  children: ReactNode; stagger?: number; className?: string
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px 0px' })
  return (
    <motion.div ref={ref} variants={staggerContainer} custom={stagger} initial="hidden" animate={inView ? 'show' : 'hidden'} className={className}>
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={staggerItem} className={className}>{children}</motion.div>
}

// ─── Animated number counter ──────────────────────────────────────────────────
export function CountUp({
  to, duration = 1.8, prefix = '', suffix = '', className,
}: {
  to: number; duration?: number; prefix?: string; suffix?: string; className?: string
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px 0px' })
  const motionVal = useMotionValue(0)
  const spring = useSpring(motionVal, { duration: duration * 1000, bounce: 0 })
  const [display, setDisplay] = useState(0)

  useEffect(() => { if (inView) motionVal.set(to) }, [inView, motionVal, to])
  useEffect(() => spring.on('change', (v) => setDisplay(Math.round(v))), [spring])

  return <span ref={ref} className={className}>{prefix}{display.toLocaleString()}{suffix}</span>
}

// ─── Word-by-word text reveal ─────────────────────────────────────────────────
export function SplitReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px 0px' })
  const words = text.split(' ')
  return (
    <span ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => {
        const t: Transition = { duration: 0.45, delay: delay + i * 0.045, ease: EASE }
        return (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
            animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
            transition={t}
            className="inline-block"
            aria-hidden
          >
            {word}{i < words.length - 1 ? '\u00a0' : ''}
          </motion.span>
        )
      })}
    </span>
  )
}

// ─── Floating particles background ───────────────────────────────────────────
export function FloatingParticles({ count = 18, className }: { count?: number; className?: string }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 8 + 6,
    delay: Math.random() * 4,
  }))
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ''}`} aria-hidden>
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-current opacity-[0.12]"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{ y: [0, -28, 0], opacity: [0.08, 0.18, 0.08] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

// ─── Scale-in on scroll ───────────────────────────────────────────────────────
export function ScaleIn({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px 0px' })
  const t: Transition = { duration: 0.65, delay, ease: EASE }
  return (
    <motion.div ref={ref} initial={{ opacity: 0, scale: 0.92 }} animate={inView ? { opacity: 1, scale: 1 } : {}} transition={t} className={className}>
      {children}
    </motion.div>
  )
}

// ─── Slide in from left / right ───────────────────────────────────────────────
export function SlideIn({
  children, from = 'left', delay = 0, className,
}: {
  children: ReactNode; from?: 'left' | 'right'; delay?: number; className?: string
}) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px 0px' })
  const x = from === 'left' ? -40 : 40
  const t: Transition = { duration: 0.65, delay, ease: EASE }
  return (
    <motion.div ref={ref} initial={{ opacity: 0, x }} animate={inView ? { opacity: 1, x: 0 } : {}} transition={t} className={className}>
      {children}
    </motion.div>
  )
}

// ─── Hover lift card ──────────────────────────────────────────────────────────
export function HoverCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      whileHover={{ y: -6, boxShadow: '0 32px 64px -24px rgba(16,36,29,0.22)' }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ─── Pulse glow ───────────────────────────────────────────────────────────────
export function PulseGlow({ className }: { className?: string }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl ${className ?? ''}`}
      animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.55, 0.35] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden
    />
  )
}

// ─── Magnetic button wrapper ──────────────────────────────────────────────────
export function MagneticWrap({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 200, damping: 18 })
  const sy = useSpring(y, { stiffness: 200, damping: 18 })

  function handleMouseMove(e: React.MouseEvent) {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.28)
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.28)
  }

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} onMouseMove={handleMouseMove} onMouseLeave={() => { x.set(0); y.set(0) }} className={className}>
      {children}
    </motion.div>
  )
}
