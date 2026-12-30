import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/logo'
import { SiteFooter } from '@/components/site-footer'
import { MasterclassEnrollCard } from '@/components/masterclass-enroll-card'
import { MASTERCLASSES } from '@/lib/masterclass-data'
import { getMasterclassPrice } from '@/lib/masterclass-price'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'AI Prompt Masterclass — Beegoo AI',
  description: 'Enroll in step-by-step AI prompt masterclasses. Build real prompts for Drama, Ads, Affiliate, UGC, Business, Explainers, and Viral Shorts.',
}

export default async function MasterclassPage() {
  const price = await getMasterclassPrice()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-ink/10">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to home
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="wrap py-16 md:py-24 text-center">
          <p className="eyebrow text-primary mb-4">AI Prompt Masterclass</p>
          <h1 className="font-serif text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.94] tracking-[-0.025em] text-ink text-balance">
            Learn to Build Prompts<br />That Actually Work
          </h1>
          <p className="mt-5 text-[1.0625rem] text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Step-by-step interactive classes. Fill in your details, generate a real AI prompt, copy it, and use it on any AI tool — ChatGPT, Claude, Gemini, and more.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-5 py-2.5 text-sm font-semibold text-primary">
            One-time enrollment · ₱{price.toLocaleString('en-PH')} per class
          </div>
        </section>

        <section className="wrap pb-20">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MASTERCLASSES.map(({ promptTemplate: _, ...cls }) => (
              <MasterclassEnrollCard key={cls.id} masterclass={cls} price={price} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
