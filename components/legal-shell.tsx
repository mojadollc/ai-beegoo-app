import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/logo'
import { PRODUCT } from '@/lib/product'

export function LegalShell({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-ink/10">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to the kit
          </Link>
        </div>
      </header>

      <main className="wrap w-full max-w-3xl flex-1 py-12 md:py-20">
        <p className="eyebrow text-primary">Legal</p>
        <h1 className="mt-4 text-balance font-serif text-[clamp(2.7rem,6vw,4.5rem)] leading-[0.94] tracking-[-0.025em] text-ink">
          {title}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: {updated}</p>
        <div className="legal-copy mt-10 border-t border-ink/10 pt-10">{children}</div>
      </main>

      <footer className="border-t border-ink/10 py-6">
        <div className="wrap flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Beegoo AI. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
            <a href={`mailto:${PRODUCT.supportEmail}`} className="hover:text-ink">
              {PRODUCT.supportEmail}
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
