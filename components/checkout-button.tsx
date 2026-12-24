'use client'

import { ReactNode, useState } from 'react'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import { BUNDLE } from '@/lib/catalog'
import { cn } from '@/lib/utils'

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
  productId?: string   // defaults to bundle id
  variant?: Variant
  size?: Size
  className?: string
  errorClassName?: string
  icon?: ReactNode
}

export function CheckoutButton({
  label,
  productId,
  variant = 'primary',
  size = 'md',
  className,
  errorClassName = 'text-destructive',
  icon,
}: CheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Default to the bundle if no specific product is requested
  const resolvedProductId = productId ?? BUNDLE.id

  async function startCheckout() {
    if (isLoading) return
    setError(null)
    setIsLoading(true)

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: resolvedProductId }),
      })
      const data = (await response.json().catch(() => null)) as
        | { checkoutUrl?: unknown; message?: unknown }
        | null

      if (!response.ok || typeof data?.checkoutUrl !== 'string') {
        setError(
          typeof data?.message === 'string'
            ? data.message
            : 'Checkout could not be started. Please try again in a moment.',
        )
        setIsLoading(false)
        return
      }

      window.location.assign(data.checkoutUrl)
    } catch {
      setError('Checkout could not be started. Check your connection and try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <button
        type="button"
        onClick={startCheckout}
        disabled={isLoading}
        aria-busy={isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-none transition-all duration-200 active:translate-y-px disabled:cursor-wait disabled:opacity-80',
          variantClasses[variant],
          variant === 'header' ? '' : sizeClasses[size],
        )}
      >
        {isLoading ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          icon ?? <ArrowUpRight aria-hidden="true" className="size-[1.1em]" />
        )}
        <span>{isLoading ? 'Opening secure checkout…' : label}</span>
      </button>
      {error ? (
        <p role="status" aria-live="polite" className={cn('max-w-md text-sm leading-relaxed', errorClassName)}>
          {error}
        </p>
      ) : null}
    </div>
  )
}
