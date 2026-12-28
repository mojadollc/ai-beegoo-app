'use client'

import Link from 'next/link'
import { Check, LockKeyhole } from 'lucide-react'
import { motion } from 'framer-motion'
import { BundleStack } from '@/components/bundle-stack'
import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { FloatingParticles, MagneticWrap, PulseGlow, Reveal, ScaleIn, SlideIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { formatPeso, PRODUCT } from '@/lib/product'

const INCLUDES = [
  'The AI Hero Playbook — 60 pages',
  'The Prompt Vault — 120 prompts',
  'The Hero Workflow Deck — 12 workflows',
  '4 printable toolkits, including a 30-day plan',
  'Instant download + your files to keep',
]

export function PricingSection({ wasCancelled = false }: { wasCancelled?: boolean }) {
  const saving = PRODUCT.compareAtPrice - PRODUCT.price

  return (
    <section
      id="get-the-kit"
      className="relative overflow-hidden border-b border-paper/10 bg-ink py-20 text-paper md:py-28"
    >
      <PulseGlow className="left-[-5%] top-[10%] h-[600px] w-[600px] bg-primary/15" />
      <PulseGlow className="right-[-5%] bottom-[5%] h-[400px] w-[400px] bg-coral/10" />
      <FloatingParticles count={20} className="text-sage" />

      <div className="wrap relative">
        <div className="grid gap-12 lg:grid-cols-[1fr_0.94fr] lg:items-center lg:gap-14 xl:gap-20">
          <SlideIn from="left">
            <div>
              <div className="flex items-center gap-3">
                <FiveBars onDark />
                <p className="eyebrow text-sage">Get the kit</p>
              </div>
              <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.5rem)] leading-[0.95] tracking-[-0.025em] text-paper">
                Everything you need to go from{' '}
                <em className="italic text-sage">beginner to hero.</em>
              </h2>
              <p className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-sage/85">
                No subscription, no upsell at the download page, no 47-module course you will never
                finish. Just three focused PDFs and the prompts to put them to work today.
              </p>
              <div className="mt-10 lg:mt-12">
                <BundleStack />
              </div>
            </div>
          </SlideIn>

          <SlideIn from="right" delay={0.1}>
            <div>
              {wasCancelled && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                  className="mb-5 rounded-2xl border border-sage/25 bg-forest-soft/70 px-4 py-3.5 text-sm leading-relaxed text-sage"
                >
                  Checkout was cancelled, so you have not been charged. Ready when you are.
                </motion.div>
              )}

              <ScaleIn>
                <div className="rounded-[2rem] bg-paper p-6 text-ink shadow-[0_40px_90px_-38px_rgba(0,0,0,0.85)] sm:p-8 lg:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="eyebrow text-muted-foreground">One-time purchase</p>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3, type: 'spring', bounce: 0.4 }}
                      className="inline-flex rounded-full bg-coral/15 px-3 py-1 text-xs font-semibold text-ink"
                    >
                      Save {formatPeso(saving)}
                    </motion.span>
                  </div>

                  <h3 className="mt-4 font-serif text-[2.35rem] leading-none tracking-[-0.02em] text-ink sm:text-[2.7rem]">
                    {PRODUCT.name}
                  </h3>

                  <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-2">
                    <span className="font-serif text-[4rem] leading-[0.85] tracking-[-0.03em] text-ink">
                      {formatPeso(PRODUCT.price)}
                    </span>
                    <span className="pb-1.5 text-lg text-muted-foreground line-through decoration-coral decoration-2">
                      {formatPeso(PRODUCT.compareAtPrice)}
                    </span>
                    <span className="self-end pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {PRODUCT.currency}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    One payment. Three PDFs. Delivered as soon as PayMongo confirms it.
                  </p>

                  <StaggerReveal stagger={0.07} className="mt-6 flex flex-col gap-3 border-t border-ink/10 pt-6">
                    {INCLUDES.map((item) => (
                      <StaggerItem key={item}>
                        <li className="flex list-none gap-3 text-[0.94rem] leading-snug text-ink">
                          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                          </span>
                          <span>{item}</span>
                        </li>
                      </StaggerItem>
                    ))}
                  </StaggerReveal>

                  <div className="mt-7">
                    <MagneticWrap>
                      <CheckoutButton
                        label={`Get instant access — ${formatPeso(PRODUCT.price)}`}
                        variant="primary"
                        size="lg"
                        className="w-full"
                      />
                    </MagneticWrap>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 text-sm text-muted-foreground">
                    <LockKeyhole aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <p>
                      Secure checkout via PayMongo. Pay with {PRODUCT.paymentMethods.slice(0, -1).join(', ')},
                      or {PRODUCT.paymentMethods[PRODUCT.paymentMethods.length - 1]}.
                    </p>
                  </div>

                  <StaggerReveal stagger={0.06} className="mt-4 flex flex-wrap gap-2">
                    {PRODUCT.paymentMethods.map((method) => (
                      <StaggerItem key={method}>
                        <span className="rounded-full border border-ink/10 bg-background px-3 py-1.5 text-xs font-medium text-ink">
                          {method}
                        </span>
                      </StaggerItem>
                    ))}
                  </StaggerReveal>

                  <p className="mt-6 border-t border-ink/10 pt-5 text-xs leading-relaxed text-muted-foreground">
                    Digital download. All sales are final once the files are accessed. By purchasing, you agree to our{' '}
                    <Link href="/terms" className="font-medium text-ink underline underline-offset-2 hover:text-primary">Terms</Link>{' '}
                    and{' '}
                    <Link href="/privacy" className="font-medium text-ink underline underline-offset-2 hover:text-primary">Privacy Policy</Link>.
                  </p>
                </div>
              </ScaleIn>
            </div>
          </SlideIn>
        </div>
      </div>
    </section>
  )
}
