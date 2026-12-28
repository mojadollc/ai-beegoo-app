'use client'

import { FiveBars } from '@/components/five-bars'
import { CountUp, FloatingParticles, Reveal, ScaleIn, SlideIn, StaggerItem, StaggerReveal } from '@/components/motion'
import { CHAPTERS, PARTS, TOOLKITS } from '@/lib/content'
import { PRODUCT } from '@/lib/product'

export function MasteryPath() {
  return (
    <section id="inside" className="border-b border-ink/10 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-3xl">
          <div className="flex items-center gap-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">What's inside</p>
          </div>
          <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            A clear path from first prompt to{' '}
            <em className="italic text-primary">your own system.</em>
          </h2>
          <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
            Eight short chapters, arranged in three parts. Read them in order or jump to the problem
            you have today. Every chapter ends with prompts you can use before the coffee gets cold.
          </p>
        </Reveal>

        <StaggerReveal stagger={0.1} className="mt-12 grid md:grid-cols-3">
          {PARTS.map((part) => {
            const partChapters = CHAPTERS.filter((chapter) => chapter.part === Number(part.number))
            return (
              <StaggerItem key={part.number}>
                <article className="border-t border-ink/10 py-8 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:px-7 md:py-0 md:first:border-l-0 md:first:pl-0 md:last:pr-0">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif text-[1.9rem] italic leading-none text-primary">{part.number}</span>
                    <span className="eyebrow text-muted-foreground">{part.label}</span>
                  </div>
                  <h3 className="mt-4 font-serif text-[2.2rem] leading-none tracking-[-0.015em] text-ink">{part.title}</h3>
                  <p className="mt-3 text-[0.94rem] leading-relaxed text-muted-foreground">{part.summary}</p>

                  <ul className="mt-6">
                    {partChapters.map((chapter) => (
                      <li key={chapter.number} className="border-t border-ink/10 py-4">
                        <div className="flex items-baseline gap-3">
                          <span className="font-serif text-[1.05rem] italic text-primary">{chapter.number}</span>
                          <h4 className="font-serif text-[1.35rem] leading-[1.12] text-ink">{chapter.title}</h4>
                        </div>
                        <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted-foreground">{chapter.thesis}</p>
                      </li>
                    ))}
                  </ul>
                </article>
              </StaggerItem>
            )
          })}
        </StaggerReveal>

        {/* Stats bar */}
        <Reveal delay={0.1} className="mt-10 grid grid-cols-3 gap-4 rounded-2xl border border-ink/10 bg-secondary/30 p-5 sm:p-6">
          {[
            { value: PRODUCT.pages, suffix: '', label: 'pages' },
            { value: PRODUCT.prompts, suffix: '', label: 'prompts' },
            { value: PRODUCT.workflows, suffix: '', label: 'workflows' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-serif text-[2.2rem] leading-none tracking-[-0.02em] text-ink sm:text-[2.8rem]">
                <CountUp to={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </Reveal>

        <ScaleIn delay={0.1} className="mt-12">
          <div className="blueprint relative overflow-hidden rounded-[2rem] bg-ink p-6 text-paper sm:p-8 lg:p-10">
            <FloatingParticles count={16} className="text-sage" />
            <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
              <SlideIn from="left">
                <div>
                  <FiveBars onDark />
                  <p className="eyebrow mt-4 text-sage">Toolkits included</p>
                  <h3 className="mt-3 text-balance font-serif text-[clamp(2rem,3.6vw,2.9rem)] leading-[0.98] tracking-[-0.02em] text-paper">
                    The pages you'll actually keep open.
                  </h3>
                  <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-sage/80">
                    Four reference pages sit at the back of the playbook. Print them, pin them, or keep
                    them one tab away while you work.
                  </p>
                  <p className="mt-5 text-[0.6875rem] font-semibold uppercase tracking-[0.15em] text-sage/70">
                    {PRODUCT.pages} pages · {PRODUCT.prompts} prompts · {PRODUCT.workflows} workflows
                  </p>
                </div>
              </SlideIn>

              <StaggerReveal stagger={0.1} className="grid gap-x-8 gap-y-0 sm:grid-cols-2">
                {TOOLKITS.map((toolkit, index) => (
                  <StaggerItem key={toolkit.title}>
                    <li className="list-none border-t border-sage/20 py-5">
                      <div className="flex items-baseline gap-3">
                        <span className="font-serif text-[1.2rem] italic leading-none text-sage">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <h4 className="font-serif text-[1.45rem] leading-[1.1] text-paper">{toolkit.title}</h4>
                          <p className="mt-1 text-sm leading-relaxed text-sage/75">{toolkit.note}</p>
                        </div>
                      </div>
                    </li>
                  </StaggerItem>
                ))}
              </StaggerReveal>
            </div>
          </div>
        </ScaleIn>
      </div>
    </section>
  )
}
