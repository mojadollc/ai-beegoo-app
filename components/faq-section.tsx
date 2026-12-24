import { ArrowUpRight, Plus } from 'lucide-react'
import { FiveBars } from '@/components/five-bars'
import { FAQS } from '@/lib/content'
import { PRODUCT } from '@/lib/product'

export function FaqSection() {
  return (
    <section id="faq" className="border-b border-ink/10 py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <div className="reveal">
          <div className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">Questions</p>
          </div>
          <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.2vw,4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            Before you <em className="italic text-primary">hit buy.</em>
          </h2>
          <p className="mt-5 max-w-md text-[1rem] leading-relaxed text-muted-foreground">
            The honest answers about what this is, what it is not, and how delivery works.
          </p>

          <div className="mt-8 rounded-[1.5rem] border border-ink/10 bg-secondary/45 p-6">
            <p className="eyebrow text-muted-foreground">Still deciding?</p>
            <p className="mt-2 font-serif text-[1.75rem] leading-[1.05] tracking-[-0.01em] text-ink">
              Read the first 10 pages for free.
            </p>
            <a
              href="/downloads/ai-hero-sample.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Open the sample PDF
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
            <p className="mt-5 border-t border-ink/10 pt-4 text-sm leading-relaxed text-muted-foreground">
              Another question? Email{' '}
              <a
                href={`mailto:${PRODUCT.supportEmail}`}
                className="font-medium text-ink underline underline-offset-2 hover:text-primary"
              >
                {PRODUCT.supportEmail}
              </a>{' '}
              and a human will reply.
            </p>
          </div>
        </div>

        <div className="reveal">
          {FAQS.map((faq, index) => (
            <details
              key={faq.question}
              name="faq"
              open={index === 0}
              className="faq-item group border-b border-ink/10 first:border-t"
            >
              <summary className="flex w-full items-start justify-between gap-5 py-5 text-left">
                <span className="flex items-start gap-4">
                  <span className="mt-[0.2rem] font-serif text-[0.95rem] italic leading-none text-primary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[1.04rem] font-semibold leading-snug text-ink">
                    {faq.question}
                  </span>
                </span>
                <span className="faq-plus mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-transform duration-200">
                  <Plus aria-hidden="true" className="size-3.5" />
                </span>
              </summary>
              <div className="pb-6 pl-9 pr-7 text-[0.95rem] leading-relaxed text-muted-foreground">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
