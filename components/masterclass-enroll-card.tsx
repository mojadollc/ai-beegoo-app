'use client'

import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { CheckoutModal } from '@/components/checkout-modal'
import type { MasterClassData } from '@/lib/masterclass-data'

type Props = { masterclass: MasterClassData; price: number }

export function MasterclassEnrollCard({ masterclass: cls, price }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="group flex flex-col rounded-2xl border border-ink/10 bg-paper p-6 transition-shadow hover:shadow-lg">
        <div className="mb-4 text-4xl">{cls.emoji}</div>
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-primary mb-1">Masterclass</p>
        <h2 className="font-serif text-xl text-ink leading-tight mb-2">{cls.title}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed flex-1">{cls.description}</p>

        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-secondary px-2.5 py-1">{cls.steps.length} steps</span>
          <span className="rounded-full bg-secondary px-2.5 py-1">Prompt builder</span>
          <span className="rounded-full bg-secondary px-2.5 py-1">Copy & use</span>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Enroll — ₱{price.toLocaleString('en-PH')}
          <ArrowUpRight className="size-4" aria-hidden />
        </button>
      </div>

      <CheckoutModal
        open={open}
        onClose={() => setOpen(false)}
        productId={`mc-${cls.id}`}
        productName={`${cls.title} Masterclass`}
        productPrice={price}
        checkoutEndpoint="/api/masterclass/enroll"
        extraPayload={{ classId: cls.id }}
        successRedirect={`/masterclass/${cls.id}`}
      />
    </>
  )
}
