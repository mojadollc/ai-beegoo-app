import type { CSSProperties } from 'react'
import Image from 'next/image'
import { BookOpen, ShieldCheck } from 'lucide-react'
import { CheckoutButton } from '@/components/checkout-button'
import { FiveBars } from '@/components/five-bars'
import { formatPeso, PRODUCT } from '@/lib/product'

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-ink/10">
      <div className="wrap grid gap-12 pb-16 pt-10 md:pb-24 md:pt-16 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-10 xl:gap-14">
        <div>
          <div className="hero-rise flex items-center gap-3" style={delay(0)}>
            <FiveBars />
            <p className="eyebrow text-muted-foreground">AI Hero Kit · Field Notes 01–03</p>
          </div>

          <h1
            className="hero-rise mt-6 text-balance font-serif text-[clamp(3rem,9.4vw,6.4rem)] font-normal leading-[0.88] tracking-[-0.03em] text-ink"
            style={delay(80)}
          >
            From “what do I type?” to <em className="italic text-primary">AI hero.</em>
          </h1>

          <p
            className="hero-rise mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-muted-foreground sm:text-lg"
            style={delay(160)}
          >
            A practical, beautifully designed field guide to using AI for real work — 104 pages, 164
            copy-ready prompts, and 12 workflows that take you from first prompt to finished project.
          </p>

          <div
            className="hero-rise mt-7 flex flex-wrap items-end gap-x-4 gap-y-2"
            style={delay(240)}
          >
            <span className="font-serif text-[3.25rem] leading-none tracking-[-0.02em] text-ink">
              {formatPeso(PRODUCT.price)}
            </span>
            <span className="pb-1.5 text-base text-muted-foreground line-through decoration-coral decoration-2">
              {formatPeso(PRODUCT.compareAtPrice)}
            </span>
            <span className="mb-1 inline-flex rounded-full bg-coral/15 px-2.5 py-1 text-xs font-semibold text-ink">
              Save {formatPeso(PRODUCT.compareAtPrice - PRODUCT.price)}
            </span>
            <span className="w-full text-sm text-muted-foreground sm:ml-1 sm:w-auto sm:pb-1.5">
              one-time · yours to keep
            </span>
          </div>

          <div
            className="hero-rise mt-7 flex flex-col gap-3 sm:flex-row sm:items-start"
            style={delay(320)}
          >
            <CheckoutButton
              label="Get instant access"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            />
            <a
              href="#preview"
              className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 text-[0.95rem] font-semibold text-ink transition-colors hover:border-ink/45 hover:bg-ink/5"
            >
              <BookOpen aria-hidden="true" className="size-[18px]" />
              Look inside
            </a>
          </div>

          <p
            className="hero-rise mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground"
            style={delay(380)}
          >
            <ShieldCheck aria-hidden="true" className="size-[16px] text-primary" />
            <span>Pay with GCash, Maya, QR Ph, or card</span>
            <span aria-hidden="true" className="text-ink/25">
              ·
            </span>
            <span>Instant PDF download</span>
          </p>
        </div>

        <div className="hero-stage relative mx-auto w-full max-w-[500px] lg:max-w-none">
          <div className="blueprint relative aspect-[5/5.95] overflow-hidden rounded-[2rem] bg-ink p-5 text-paper shadow-[0_36px_80px_-36px_rgba(16,36,29,0.65)] sm:p-8 lg:aspect-[5/5.5]">
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between gap-4">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-sage/80">
                  The complete kit
                </p>
                <span className="rounded-full border border-sage/25 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-sage">
                  3 PDFs
                </span>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center py-5">
                <div className="book-scene relative z-10 w-[64%] max-w-[292px] -translate-x-[7%] sm:w-[61%]">
                  <div className="book-object">
                    <Image
                      src="/images/books/playbook-cover.png"
                      alt="Cover of The AI Hero Playbook: The AI Hero Playbook — from first prompt to finished work."
                      width={900}
                      height={1273}
                      priority
                      sizes="(min-width: 1024px) 300px, 60vw"
                      className="book-cover-img"
                    />
                  </div>
                </div>

                <div className="absolute bottom-[10%] right-0 z-0 w-[37%] max-w-[176px] rotate-[7deg] overflow-hidden rounded-[3px] border border-paper/10 shadow-[0_26px_45px_-16px_rgba(0,0,0,0.7)]">
                  <Image
                    src="/images/preview/03-the-five-part-prompt.png"
                    alt="A sample interior page from the playbook showing the five-part prompt framework."
                    width={900}
                    height={1273}
                    sizes="(min-width: 1024px) 180px, 34vw"
                    className="h-auto w-full"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-sage/15 pt-4">
                <div>
                  <p className="font-serif text-lg leading-none text-paper">Playbook · Vault · Deck</p>
                  <p className="mt-1.5 text-[0.65rem] uppercase tracking-[0.15em] text-sage/75">
                    104 pages · 164 prompts · 12 workflows
                  </p>
                </div>
                <FiveBars onDark />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
