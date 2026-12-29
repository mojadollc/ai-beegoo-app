'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { Reveal, SlideIn } from '@/components/motion'
import { cn } from '@/lib/utils'
import type { StorefrontProduct } from '@/lib/storefront-types'

type PreviewItem = {
  src: string
  title: string
  kicker: string
  description: string
}

function buildPreviewItems(products: StorefrontProduct[]): PreviewItem[] {
  if (products.length === 0) return []
  return products.map((p, i) => ({
    src: p.cover,
    title: p.name,
    kicker: p.tag || `Ebook ${String(i + 1).padStart(2, '0')}`,
    description: p.tagline || p.description.split('\n')[0] || p.description.slice(0, 120),
  }))
}

export function LookInside({ products }: { products: StorefrontProduct[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const items = buildPreviewItems(products)
  const total = items.length
  const active = items[activeIndex]

  if (total === 0) return null

  function showPrevious() { setActiveIndex((i) => (i - 1 + total) % total) }
  function showNext() { setActiveIndex((i) => (i + 1) % total) }

  function openDialog() {
    dialogRef.current?.showModal()
    document.body.style.overflow = 'hidden'
  }

  function closeDialog() {
    dialogRef.current?.close()
    document.body.style.overflow = ''
  }

  return (
    <section id="preview" className="relative overflow-hidden bg-ink py-20 text-paper md:py-28">
      <div className="wrap">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <FiveBars onDark />
              <p className="eyebrow text-sage">Look inside</p>
            </div>
            <h2 className="mt-5 text-balance font-serif text-[clamp(2.35rem,5.6vw,4.4rem)] leading-[0.95] tracking-[-0.025em] text-paper">
              Flip through it <em className="italic text-sage">before you buy.</em>
            </h2>
            <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-sage/85">
              Real covers from every ebook in the collection. No email gate, no fake mockups.
            </p>
          </div>
          <a
            href="#catalog"
            className="inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-full border border-sage/25 px-5 py-3 text-sm font-semibold text-paper transition-colors hover:border-sage/60 hover:bg-paper/10 focus-visible:outline-sage"
          >
            See all ebooks
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </Reveal>

        <SlideIn from="left" delay={0.1} className="mt-10 grid gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:items-center xl:gap-12">
          {/* Main preview */}
          <div className="blueprint relative overflow-hidden rounded-[2rem] border border-sage/15 bg-forest-soft/65 p-5 sm:p-8">
            <div className="mx-auto w-full max-w-[390px]">
              <button
                type="button"
                onClick={openDialog}
                aria-label={`Open larger preview of ${active.title}`}
                className="group relative block w-full cursor-zoom-in rounded-[4px] focus-visible:outline-sage"
              >
                <motion.div
                  key={active.src}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  <Image
                    src={active.src}
                    alt={`Cover of ${active.title}`}
                    width={900}
                    height={1273}
                    sizes="(min-width: 1024px) 390px, 80vw"
                    className="h-auto w-full rounded-[4px] shadow-[0_28px_55px_-18px_rgba(0,0,0,0.75)]"
                  />
                </motion.div>
                <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-medium text-paper shadow-lg backdrop-blur-sm transition-colors group-hover:bg-primary">
                  <Maximize2 aria-hidden="true" className="size-3.5" />
                  Expand
                </span>
              </button>
            </div>

            {total > 1 && (
              <div className="mt-5 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous ebook"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-sage/25 text-paper transition-colors hover:border-sage/60 hover:bg-paper/10 focus-visible:outline-sage"
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                </button>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.17em] text-sage/80" aria-live="polite">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </p>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next ebook"
                  className="inline-flex size-11 items-center justify-center rounded-full border border-sage/25 text-paper transition-colors hover:border-sage/60 hover:bg-paper/10 focus-visible:outline-sage"
                >
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </div>
            )}
          </div>

          {/* Info panel */}
          <div>
            <p className="eyebrow text-sage">{active.kicker}</p>
            <h3 className="mt-4 text-balance font-serif text-[clamp(2.2rem,4.4vw,3.5rem)] leading-[1] tracking-[-0.02em] text-paper">
              {active.title}
            </h3>
            <p className="mt-4 min-h-[4.5rem] max-w-xl text-[1.02rem] leading-relaxed text-sage/85">
              {active.description}
            </p>

            {/* Thumbnail strip */}
            {total > 1 && (
              <div className={`mt-7 grid gap-2.5 sm:gap-3 ${total <= 4 ? 'grid-cols-4' : 'grid-cols-4'}`}>
                {items.map((item, index) => (
                  <button
                    key={item.src + index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show ${item.title}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                    className={cn(
                      'group relative overflow-hidden rounded-lg border transition-all duration-200 focus-visible:outline-sage',
                      index === activeIndex
                        ? 'border-sage opacity-100 shadow-[0_0_0_1px_rgba(196,216,197,0.35)]'
                        : 'border-transparent opacity-55 hover:opacity-100',
                    )}
                  >
                    <Image
                      src={item.src}
                      alt=""
                      width={900}
                      height={1273}
                      sizes="(min-width: 1024px) 110px, 22vw"
                      className="h-auto w-full"
                    />
                    <span className="absolute left-2 top-2 rounded-sm bg-ink/85 px-1.5 py-0.5 text-[0.6rem] font-semibold tracking-[0.08em] text-paper">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <p className="mt-4 text-sm text-sage/65">
              {total > 1 ? 'Select a cover to preview it. Click the large image to expand.' : 'Click the cover to expand.'}
            </p>
          </div>
        </SlideIn>
      </div>

      {/* Lightbox dialog */}
      <dialog
        ref={dialogRef}
        aria-label="Larger cover preview"
        className="preview-dialog m-auto w-[min(92vw,760px)]"
        onClick={(e) => { if (e.target === e.currentTarget) closeDialog() }}
        onClose={() => { document.body.style.overflow = '' }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); showPrevious() }
          if (e.key === 'ArrowRight') { e.preventDefault(); showNext() }
        }}
      >
        <div className="flex max-h-[92vh] w-full flex-col items-center">
          <div className="flex w-full items-center justify-between gap-4 pb-3 text-paper">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-sage">
              {active.kicker} · {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close preview"
              className="inline-flex size-10 items-center justify-center rounded-full border border-sage/25 text-paper transition-colors hover:bg-paper/10 focus-visible:outline-sage"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div className="overflow-hidden rounded-md shadow-2xl">
            <Image
              key={active.src}
              src={active.src}
              alt={`Cover of ${active.title}`}
              width={900}
              height={1273}
              sizes="(min-width: 760px) 760px, 92vw"
              className="h-auto max-h-[calc(92vh-9rem)] w-auto"
            />
          </div>

          {total > 1 && (
            <div className="mt-3 flex w-full items-center justify-between gap-3 text-sm text-paper">
              <button
                type="button"
                onClick={showPrevious}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-medium transition-colors hover:bg-paper/10 focus-visible:outline-sage"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Previous
              </button>
              <p className="hidden text-center text-sage/80 sm:block">{active.title}</p>
              <button
                type="button"
                onClick={showNext}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-medium transition-colors hover:bg-paper/10 focus-visible:outline-sage"
              >
                Next
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </section>
  )
}
