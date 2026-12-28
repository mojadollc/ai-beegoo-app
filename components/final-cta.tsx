'use client'

import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { FloatingParticles, MagneticWrap, PulseGlow, Reveal, SplitReveal } from '@/components/motion'
import { BUNDLE, formatPeso } from '@/lib/catalog'

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-primary py-20 text-primary-foreground md:py-28">
      <PulseGlow className="left-[10%] top-[-20%] h-[500px] w-[500px] bg-white/10" />
      <PulseGlow className="right-[5%] bottom-[-10%] h-[400px] w-[400px] bg-sage/20" />
      <FloatingParticles count={22} className="text-white" />

      <div className="wrap relative">
        <Reveal className="flex flex-col items-center text-center">
          <FiveBars onDark />
          <h2 className="mt-6 max-w-4xl text-balance font-serif text-[clamp(2.6rem,6.6vw,5.3rem)] leading-[0.9] tracking-[-0.03em] text-primary-foreground">
            Your next prompt could be{' '}
            <SplitReveal text="the good one." delay={0.3} className="italic text-sage" />
          </h2>
          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-paper/90">
            Get the complete AI Hero Kit and turn AI from a novelty into your unfair advantage —
            starting with the task already open in another tab.
          </p>
          <div className="mt-8 flex w-full flex-col items-center gap-4">
            <MagneticWrap>
              <CheckoutButton
                label={`Get the bundle — ${formatPeso(BUNDLE.price)}`}
                productId={BUNDLE.id}
                variant="paper"
                size="lg"
                className="w-full max-w-xs sm:w-auto"
                errorClassName="text-paper"
              />
            </MagneticWrap>
            <p className="text-sm text-paper/90">
              Instant download · 5 PDFs · {BUNDLE.totalPages} pages · {BUNDLE.totalPrompts} prompts
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
