import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { MASTERCLASSES } from '@/lib/masterclass-data'
import { getMasterclassPrice } from '@/lib/masterclass-price'

export const dynamic = 'force-dynamic'

export async function MasterclassSection() {
  const price = await getMasterclassPrice()
  return (
    <section className="wrap py-20 md:py-28">
      <div className="text-center mb-12">
        <p className="eyebrow text-primary mb-4">AI Prompt Masterclass</p>
        <h2 className="font-serif text-[clamp(2rem,4.5vw,3.2rem)] leading-[0.96] tracking-[-0.02em] text-ink text-balance">
          Build Real Prompts,<br />Step by Step
        </h2>
        <p className="mt-4 text-[1.0625rem] text-muted-foreground max-w-lg mx-auto leading-relaxed">
          Interactive classes where you fill in your details and get a ready-to-use AI prompt — copy it straight to ChatGPT, Claude, or Gemini.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-10">
        {MASTERCLASSES.map((cls) => (
          <div
            key={cls.id}
            className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-paper p-4"
          >
            <span className="text-2xl shrink-0">{cls.emoji}</span>
            <div>
              <p className="text-sm font-semibold text-ink leading-tight">{cls.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{cls.tagline}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link
          href="/masterclass"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          View All Classes — ₱{price.toLocaleString('en-PH')} each
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
        <p className="mt-3 text-xs text-muted-foreground">One-time payment · Lifetime access · Use on any AI tool</p>
      </div>
    </section>
  )
}
