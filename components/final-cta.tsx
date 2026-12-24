import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { formatPeso, PRODUCT } from '@/lib/product'

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-primary py-20 text-primary-foreground md:py-28">
      <div className="wrap">
        <div className="reveal flex flex-col items-center text-center">
          <FiveBars onDark />
          <h2 className="mt-6 max-w-4xl text-balance font-serif text-[clamp(2.6rem,6.6vw,5.3rem)] leading-[0.9] tracking-[-0.03em] text-primary-foreground">
            Your next prompt could be <em className="italic text-sage">the good one.</em>
          </h2>
          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-paper/90">
            Get the complete AI Hero Kit and turn AI from a novelty into your unfair advantage —
            starting with the task already open in another tab.
          </p>
          <div className="mt-8 flex w-full flex-col items-center gap-4">
            <CheckoutButton
              label={`Get the kit — ${formatPeso(PRODUCT.price)}`}
              variant="paper"
              size="lg"
              className="w-full max-w-xs sm:w-auto"
              errorClassName="text-paper"
            />
            <p className="text-sm text-paper/90">
              Instant download · 3 PDFs · {PRODUCT.pages} pages · {PRODUCT.prompts} prompts
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
