import { CheckoutButton } from '@/components/checkout-button'
import { formatPeso } from '@/lib/storefront-types'
import type { StorefrontBundle } from '@/lib/storefront-types'

export function MobileCta({ bundle }: { bundle: StorefrontBundle | null }) {
  if (!bundle) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_34px_-20px_rgba(16,36,29,0.4)] backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg items-start gap-3">
        <div className="shrink-0 pt-0.5">
          <p className="font-serif text-[1.75rem] leading-none text-ink">{formatPeso(bundle.price)}</p>
          <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {bundle.products.length} PDFs · one-time
          </p>
        </div>
        <CheckoutButton label="Get the bundle" productId={bundle.id} variant="primary" className="min-w-0 flex-1" />
      </div>
    </div>
  )
}
