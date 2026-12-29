'use client'

import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { FloatingParticles, MagneticWrap, PulseGlow, Reveal, SplitReveal } from '@/components/motion'
import { formatPeso } from '@/lib/storefront-types'
import type { StorefrontBundle } from '@/lib/storefront-types'

export function FinalCta({ bundle }: { bundle: StorefrontBundle | null }) {
  return (
    <section className="relative overflow-hidden bg-primary py-20 text-primary-foreground md:py-28">
      <PulseGlow className="left-[10%] top-[-20%] h-[500px] w-[500px] bg-white/10" />
      <PulseGlow className="right-[5%] bottom-[-10%] h-[400px] w-[400px] bg-sage/20" />
      <FloatingParticles count={22} className="text-white" />

      <div className="wrap relative">
        <Reveal className="flex flex-col items-center text-center">
          <FiveBars onDark />
          <h2 className="mt-6 max-w-4xl text-balance font-serif text-[clamp(2.6rem,6.6vw,5.3rem)] leading-[0.9] tracking-[-0.03em] text-primary-foreground">
            Ang susunod mong prompt ay maaaring{' '}
            <SplitReveal text="ang pinakamahusay." delay={0.3} className="italic text-sage" />
          </h2>
          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-paper/90">
            Kunin ang kumpletong koleksyon at gawing tunay na kalamangan ang AI — simula sa task na bukas na sa kabilang tab.
          </p>
          {bundle && (
            <div className="mt-8 flex w-full flex-col items-center gap-4">
              <MagneticWrap>
                <CheckoutButton
                  label={`Kunin ang bundle — ${formatPeso(bundle.price)}`}
                  productId={bundle.id}
                  productName={bundle.name}
                  variant="paper"
                  size="lg"
                  className="w-full max-w-xs sm:w-auto"
                  errorClassName="text-paper"
                />
              </MagneticWrap>
              <p className="text-sm text-paper/90">
                Instant download · {bundle.products.length} PDFs · {bundle.totalPages} pages · {bundle.totalPrompts} prompts
              </p>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
