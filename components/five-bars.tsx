import { cn } from '@/lib/utils'

export function FiveBars({ onDark = false, className }: { onDark?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('five-bars', onDark && 'on-dark', className)}>
      <span />
      <span />
      <span />
      <span />
      <span />
    </span>
  )
}
