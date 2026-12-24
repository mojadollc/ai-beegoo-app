import Link from 'next/link'
import { FiveBars } from '@/components/five-bars'
import { cn } from '@/lib/utils'

export function Logo({
  inverse = false,
  href = '/',
  className,
}: {
  inverse?: boolean
  href?: string
  className?: string
}) {
  return (
    <Link
      href={href}
      aria-label="Beegoo AI — home"
      className={cn(
        'inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-offset-4',
        inverse ? 'focus-visible:outline-sage' : 'focus-visible:outline-primary',
        className,
      )}
    >
      <FiveBars onDark={inverse} />
      <span className="flex items-baseline gap-1">
        <span
          className={cn(
            'text-[1.4rem] font-bold leading-none tracking-[-0.045em]',
            inverse ? 'text-paper' : 'text-ink',
          )}
        >
          beegoo
        </span>
        <span
          className={cn(
            'font-serif text-[1.05rem] italic leading-none',
            inverse ? 'text-sage' : 'text-primary',
          )}
        >
          AI
        </span>
      </span>
    </Link>
  )
}
