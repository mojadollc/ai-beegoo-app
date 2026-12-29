'use client'

import { ReactNode, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { BUNDLE } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { CheckoutModal } from '@/components/checkout-modal'

type Variant = 'primary' | 'paper' | 'outline' | 'header'
type Size = 'md' | 'lg'

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-primary text-primary-foreground shadow-[0_14px_34px_-16px_rgba(36,71,224,0.85)] hover:bg-primary/90 focus-visible:outline-primary',
  paper:
    'bg-paper text-ink shadow-[0_14px_34px_-16px_rgba(0,0,0,0.45)] hover:bg-sage focus-visible:outline-paper',
  outline:
    'border border-ink/25 bg-transparent text-ink hover:border-ink/50 hover:bg-ink/5 focus-visible:outline-ink',
  header:
    'bg-ink px-4 py-2.5 text-[0.8125rem] text-paper hover:bg-primary focus-visible:outline-ink',
}

const sizeClasses: Record<Size, string> = {
  md: 'min-h-11 px-5 py-3 text-sm',
  lg: 'min-h-[3.25rem] px-6 py-3.5 text-[0.95rem]',
}

type CheckoutButtonProps = {
  label: string
  productId?: string
  productName?: string
  productPrice?: number
  variant?: Variant
  size?: Size
  className?: string
  errorClassName?: string
  icon?: ReactNode
}

export function CheckoutButton({
  label,
  productId,
  productName,
  productPrice,
  variant = 'primary',
  size = 'md',
  className,
  icon,
}: CheckoutButtonProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const resolvedProductId = productId ?? BUNDLE.id

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-none transition-all duration-200 active:translate-y-px',
          variantClasses[variant],
          variant === 'header' ? '' : sizeClasses[size],
          className,
        )}
      >
        {icon ?? <ArrowUpRight aria-hidden="true" className="size-[1.1em]" />}
        <span>{label}</span>
      </button>

      <CheckoutModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        productId={resolvedProductId}
        productName={productName}
        productPrice={productPrice}
      />
    </>
  )
}
