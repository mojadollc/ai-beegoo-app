import { CheckoutButton } from '@/components/checkout-button'
import { BUNDLE, formatPeso } from '@/lib/catalog'

export function MobileCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_34px_-20px_rgba(16,36,29,0.4)] backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg items-start gap-3">
        <div className="shrink-0 pt-0.5">
          <p className="font-serif text-[1.75rem] leading-none text-ink">{formatPeso(BUNDLE.price)}</p>
          <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            5 PDFs · one-time
          </p>
        </div>
        <CheckoutButton label="Get the bundle" productId={BUNDLE.id} variant="primary" className="min-w-0 flex-1" />
      </div>
    </div>
  )
}
