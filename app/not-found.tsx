import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Logo } from '@/components/logo'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-ink/10">
        <div className="wrap flex h-[4.5rem] items-center">
          <Logo />
        </div>
      </header>

      <main className="wrap flex w-full max-w-2xl flex-1 flex-col justify-center py-20">
        <p className="eyebrow text-primary">404 · Page not found</p>
        <h1 className="mt-5 text-balance font-serif text-[clamp(2.9rem,7vw,5rem)] leading-[0.92] tracking-[-0.03em] text-ink">
          This page skipped <em className="italic text-primary">a chapter.</em>
        </h1>
        <p className="mt-6 text-[1.0625rem] leading-relaxed text-muted-foreground">
          The page you are looking for does not exist or has moved. The kit is still right where you
          left it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to the kit
          </Link>
          <Link
            href="/#preview"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink/20 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink/5"
          >
            Look inside
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </main>
    </div>
  )
}
