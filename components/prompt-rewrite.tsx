'use client'

import { ArrowDown } from 'lucide-react'
import { motion } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { HoverCard, Reveal, SlideIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { PROMPT_EXAMPLE } from '@/lib/content'

export function PromptRewrite() {
  return (
    <section id="rewrite" className="border-b border-ink/10 bg-secondary/35 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-3xl">
          <div className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">The shift</p>
          </div>
          <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            Most people ask for a result.{' '}
            <em className="italic text-primary">Heroes give a brief.</em>
          </h2>
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
            AI is not a search box. It is more like a brilliant new hire who knows nothing about your
            context. The difference between a generic answer and a useful one is usually five details
            you forgot to mention.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:gap-5">
          <SlideIn from="left" delay={0.1}>
            <HoverCard className="flex h-full flex-col rounded-[1.75rem] border border-ink/10 bg-card p-6 shadow-[0_20px_50px_-38px_rgba(16,36,29,0.35)] sm:p-8">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="size-2 rounded-full bg-muted-foreground/50" />
                <p className="eyebrow text-muted-foreground">The usual prompt</p>
              </div>
              <p className="mt-7 font-serif text-[1.85rem] leading-[1.14] tracking-[-0.01em] text-ink sm:text-[2.1rem]">
                "{PROMPT_EXAMPLE.beginner}"
              </p>
              <div className="mt-auto pt-10">
                <p className="border-t border-ink/10 pt-4 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-ink">What you get: </span>
                  A generic post that could belong to anyone. You still do the thinking — and most of the rewriting.
                </p>
              </div>
            </HoverCard>
          </SlideIn>

          <SlideIn from="right" delay={0.18}>
            <HoverCard className="blueprint relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-ink p-6 text-paper shadow-[0_28px_60px_-32px_rgba(16,36,29,0.6)] sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="size-2 rounded-full bg-coral" />
                  <p className="eyebrow text-sage">The hero prompt</p>
                </div>
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, type: 'spring', bounce: 0.4 }}
                  className="rounded-full border border-sage/25 px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.13em] text-sage"
                >
                  5 parts added
                </motion.span>
              </div>
              <p className="mt-7 text-[1.05rem] leading-[1.65] text-paper sm:text-[1.125rem]">
                {PROMPT_EXAMPLE.hero}
              </p>
              <div className="mt-auto pt-8">
                <StaggerReveal stagger={0.07} className="flex flex-wrap gap-2">
                  {PROMPT_EXAMPLE.parts.map((part) => (
                    <StaggerItem key={part.label}>
                      <span className="inline-flex items-center gap-2 rounded-full border border-sage/20 bg-paper/5 px-3 py-1.5 text-xs font-medium text-sage">
                        <span aria-hidden="true" className={`size-1.5 rounded-full ${part.color}`} />
                        {part.label}
                      </span>
                    </StaggerItem>
                  ))}
                </StaggerReveal>
                <p className="mt-5 border-t border-sage/15 pt-4 text-sm leading-relaxed text-sage/85">
                  <span className="font-semibold text-paper">What you get: </span>
                  A usable first draft with a direction. You edit it instead of starting over.
                </p>
              </div>
            </HoverCard>
          </SlideIn>
        </div>

        <Reveal delay={0.1} className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>
            <span className="font-semibold text-ink">Same task.</span> Five details added. A completely different first draft.
          </p>
          <a
            href="#inside"
            className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
          >
            See how the method unfolds
            <ArrowDown aria-hidden="true" className="size-4" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
