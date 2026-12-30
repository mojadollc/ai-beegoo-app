'use client'

import { useEffect, useState } from 'react'
import { LoaderCircle, Lock, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

type Props = {
  sessionId: string | null
  classId: string
  children: React.ReactNode
}

export function MasterclassGate({ sessionId, classId, children }: Props) {
  const [status, setStatus] = useState<'checking' | 'paid' | 'unpaid'>('checking')

  useEffect(() => {
    if (!sessionId) { setStatus('unpaid'); return }
    fetch(`/api/paymongo/verify?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        // Accept if paid AND the product matches this masterclass
        const productMatch =
          !data.productId ||
          data.productId === `mc-${classId}` ||
          data.productId?.includes(classId)
        setStatus(data.paid && productMatch ? 'paid' : 'unpaid')
      })
      .catch(() => setStatus('unpaid'))
  }, [sessionId, classId])

  if (status === 'checking') {
    return (
      <div className="wrap flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <LoaderCircle className="size-8 animate-spin text-primary" />
          <p className="text-sm">Verifying your enrollment…</p>
        </div>
      </div>
    )
  }

  if (status === 'unpaid') {
    return (
      <div className="wrap flex min-h-[60vh] items-center justify-center">
        <div className="mx-auto max-w-md text-center">
          <div className="mb-4 inline-flex size-14 items-center justify-center rounded-full bg-ink/5">
            <Lock className="size-6 text-muted-foreground" />
          </div>
          <h2 className="font-serif text-2xl text-ink mb-3">This class is locked</h2>
          <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
            You need to enroll to access this masterclass. One-time payment, lifetime access.
          </p>
          <Link
            href="/masterclass"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Enroll Now
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
