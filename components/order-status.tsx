'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import {
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  LoaderCircle,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { FiveBars } from '@/components/five-bars'
import { PRODUCT } from '@/lib/product'

type FileInfo = { id: string; title: string; label: string; meta: string }

type VerifyResponse = {
  paid: boolean
  reference?: string
  expiresAt?: string
  // opaque one-time token handles keyed by file id — NOT download URLs
  downloads?: Record<string, string>
  files?: FileInfo[]
  code?: string
  message?: string
}

class VerifyError extends Error {
  status: number
  code?: string
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'VerifyError'
    this.status = status
    this.code = code
  }
}

async function fetchVerify(url: string): Promise<VerifyResponse> {
  const response = await fetch(url, { cache: 'no-store' })
  const body = (await response.json().catch(() => null)) as VerifyResponse | null
  if (!response.ok) {
    throw new VerifyError(
      body?.message ?? 'We could not confirm your payment right now. Please try again in a moment.',
      response.status,
      body?.code,
    )
  }
  return body ?? { paid: false }
}

// POST the opaque token in the request body — it never appears in the URL bar,
// browser history, server access logs, or the Network tab URL column.
async function triggerDownload(tokenId: string, filename: string) {
  const response = await fetch('/api/download', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: tokenId }),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null
    throw new Error(body?.error ?? 'Download failed. Please refresh and try again.')
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  setTimeout(() => { URL.revokeObjectURL(url); a.remove() }, 1000)
}

function DownloadSection({
  downloads,
  files,
  reference,
  isValidating,
  onRecheck,
}: {
  downloads: Record<string, string>
  files: FileInfo[]
  reference?: string
  isValidating: boolean
  onRecheck: () => void
}) {
  const [states, setStates] = useState<Record<string, 'idle' | 'loading' | 'done' | 'error'>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function handleDownload(fileId: string, filename: string) {
    const tokenId = downloads[fileId]
    if (!tokenId) return
    setStates((s) => ({ ...s, [fileId]: 'loading' }))
    setErrors((e) => ({ ...e, [fileId]: '' }))
    try {
      await triggerDownload(tokenId, filename)
      setStates((s) => ({ ...s, [fileId]: 'done' }))
    } catch (err) {
      setStates((s) => ({ ...s, [fileId]: 'error' }))
      setErrors((e) => ({ ...e, [fileId]: err instanceof Error ? err.message : 'Download failed.' }))
    }
  }

  // Derive filename from file id (fallback)
  function filenameFor(id: string) {
    const map: Record<string, string> = {
      playbook: 'the-ai-hero-playbook.pdf',
      vault: 'the-prompt-vault.pdf',
      workflows: 'the-hero-workflow-deck.pdf',
    }
    return map[id] ?? `${id}.pdf`
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <FiveBars />
        <p className="eyebrow text-primary">Order complete</p>
      </div>
      <h1 className="mt-5 max-w-3xl text-balance font-serif text-[clamp(2.6rem,5.8vw,4.5rem)] leading-[0.94] tracking-[-0.025em] text-ink">
        You're in. <em className="italic text-primary">Your kit is ready.</em>
      </h1>
      <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
        PayMongo confirmed your payment
        {reference ? (
          <>
            {' '}under reference <span className="font-medium text-ink">{reference}</span>
          </>
        ) : null}
        . Click each button below to save the PDFs to your device.
      </p>

      <div className="mt-8 flex items-start gap-3 rounded-[1.25rem] border border-ink/10 bg-secondary/45 px-4 py-3.5 text-sm leading-relaxed text-ink">
        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
        <p>
          PayMongo is sending a receipt to the email you used at checkout. If you do not see it in a
          few minutes, check your promotions or spam folder.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {files.map((file, index) => {
          const tokenId = downloads[file.id]
          if (!tokenId) return null
          const state = states[file.id] ?? 'idle'
          const errMsg = errors[file.id]
          const filename = filenameFor(file.id)

          return (
            <article
              key={file.id}
              className="flex flex-col rounded-[1.5rem] border border-ink/10 bg-card p-5 shadow-[0_22px_50px_-38px_rgba(16,36,29,0.4)]"
            >
              <span className="self-end text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                PDF {String(index + 1).padStart(2, '0')}
              </span>

              <p className="eyebrow mt-4 text-primary">{file.label}</p>
              <h2 className="mt-2 font-serif text-[1.75rem] leading-[1.03] tracking-[-0.01em] text-ink">
                {file.title}
              </h2>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">{file.meta}</p>

              {errMsg && (
                <p className="mt-3 text-xs text-destructive leading-snug">{errMsg}</p>
              )}

              <button
                type="button"
                disabled={state === 'loading'}
                onClick={() => handleDownload(file.id, filename)}
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-primary focus-visible:outline-ink disabled:opacity-60"
              >
                {state === 'loading' ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : state === 'done' ? (
                  <CheckCircle2 aria-hidden="true" className="size-4 text-green-400" />
                ) : (
                  <ArrowDownToLine aria-hidden="true" className="size-4" />
                )}
                {state === 'loading' ? 'Downloading…' : state === 'done' ? 'Saved!' : 'Download PDF'}
              </button>
            </article>
          )
        })}
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-[1.5rem] border border-ink/10 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            Each download button is a private one-time link. If a button stops working, click
            "Refresh links" to get fresh ones. Links expire after seven days.
          </p>
        </div>
        <button
          type="button"
          onClick={onRecheck}
          disabled={isValidating}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-ink/15 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw aria-hidden="true" className={isValidating ? 'size-4 animate-spin' : 'size-4'} />
          Refresh links
        </button>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Trouble downloading? Email{' '}
        <a
          href={`mailto:${PRODUCT.supportEmail}?subject=${encodeURIComponent('Help with my AI Hero Kit download')}`}
          className="font-medium text-ink underline underline-offset-2 hover:text-primary"
        >
          {PRODUCT.supportEmail}
        </a>{' '}
        with your receipt and we will help you sort it out.
      </p>
    </div>
  )
}

const WAIT_WINDOW_MS = 75_000

export function OrderStatus({ sessionId }: { sessionId: string }) {
  const [timedOut, setTimedOut] = useState(false)
  const [waitCycle, setWaitCycle] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), WAIT_WINDOW_MS)
    return () => window.clearTimeout(timer)
  }, [waitCycle])

  const { data, error, isValidating, mutate } = useSWR<VerifyResponse, VerifyError>(
    `/api/paymongo/verify?session_id=${encodeURIComponent(sessionId)}`,
    fetchVerify,
    {
      refreshInterval: (latest) => {
        if (latest?.paid || timedOut) return 0
        if (
          error &&
          (error.status === 400 ||
            error.status === 403 ||
            error.code === 'PAYMENTS_NOT_CONFIGURED' ||
            error.code === 'INVALID_SESSION')
        ) {
          return 0
        }
        return 3000
      },
      refreshWhenHidden: false,
      revalidateOnFocus: true,
      dedupingInterval: 1500,
      errorRetryInterval: 4000,
      errorRetryCount: 4,
    },
  )

  function recheck() {
    setTimedOut(false)
    setWaitCycle((c) => c + 1)
    void mutate()
  }

  if (data?.paid && data.downloads && data.files) {
    return (
      <DownloadSection
        downloads={data.downloads}
        files={data.files}
        reference={data.reference}
        isValidating={isValidating}
        onRecheck={recheck}
      />
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3">
          <FiveBars />
          <p className="eyebrow text-primary">One more step</p>
        </div>
        <h1 className="mt-5 text-balance font-serif text-[clamp(2.6rem,5.8vw,4.2rem)] leading-[0.94] tracking-[-0.025em] text-ink">
          We couldn't confirm this order <em className="italic text-primary">just yet.</em>
        </h1>

        <div role="alert" className="mt-8 rounded-[1.5rem] border border-coral/40 bg-card p-6">
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div>
              <p className="font-medium leading-relaxed text-ink">{error.message}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                If you were charged, your payment is safe. Keep your PayMongo receipt and try again in
                a moment.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={recheck}
              disabled={isValidating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70"
            >
              <RefreshCw aria-hidden="true" className={isValidating ? 'size-4 animate-spin' : 'size-4'} />
              {isValidating ? 'Checking…' : 'Try again'}
            </button>
            <a
              href={`mailto:${PRODUCT.supportEmail}?subject=${encodeURIComponent('Help with my AI Hero Kit order')}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink/5"
            >
              <Mail aria-hidden="true" className="size-4" />
              Email support
            </a>
          </div>
        </div>
      </div>
    )
  }

  if (timedOut) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3">
          <FiveBars />
          <p className="eyebrow text-primary">Still open</p>
        </div>
        <h1 className="mt-5 text-balance font-serif text-[clamp(2.6rem,5.8vw,4.2rem)] leading-[0.94] tracking-[-0.025em] text-ink">
          We haven't seen a completed payment <em className="italic text-primary">yet.</em>
        </h1>
        <p className="mt-5 text-[1.0625rem] leading-relaxed text-muted-foreground">
          This checkout is still open, or it was not completed. If you closed the PayMongo page
          without paying, you were not charged. If you did pay, confirmation can take a moment —
          check again or look for your PayMongo receipt.
        </p>

        <div className="mt-8 rounded-[1.5rem] border border-ink/10 bg-card p-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={recheck}
              disabled={isValidating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70"
            >
              <RefreshCw aria-hidden="true" className={isValidating ? 'size-4 animate-spin' : 'size-4'} />
              {isValidating ? 'Checking…' : 'Check again'}
            </button>
            <Link
              href="/#get-the-kit"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink/5"
            >
              Back to the kit
            </Link>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Paid but still stuck? Email{' '}
            <a
              href={`mailto:${PRODUCT.supportEmail}?subject=${encodeURIComponent('Help with my AI Hero Kit order')}`}
              className="font-medium text-ink underline underline-offset-2 hover:text-primary"
            >
              {PRODUCT.supportEmail}
            </a>{' '}
            with your PayMongo receipt or reference number.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-3">
        <FiveBars />
        <p className="eyebrow text-primary">Finishing up</p>
      </div>
      <h1 className="mt-5 text-balance font-serif text-[clamp(2.6rem,5.8vw,4.2rem)] leading-[0.94] tracking-[-0.025em] text-ink">
        Confirming your payment…
      </h1>
      <p className="mt-5 text-[1.0625rem] leading-relaxed text-muted-foreground">
        We are checking your payment with PayMongo. This usually takes a few seconds. Keep this page
        open and your download buttons will appear here automatically.
      </p>

      <div className="mt-8 rounded-[1.5rem] border border-ink/10 bg-card p-6">
        <div className="flex items-center gap-3" role="status" aria-live="polite">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-primary" />
          <p className="font-medium text-ink">Waiting for PayMongo confirmation</p>
        </div>
        <ol className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-5 text-sm text-muted-foreground">
          <li className="flex gap-3">
            <span className="font-serif text-base italic leading-none text-primary">01</span>
            <span>You complete payment on PayMongo's secure checkout page.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-base italic leading-none text-primary">02</span>
            <span>PayMongo confirms the payment to our server.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-base italic leading-none text-primary">03</span>
            <span>Your PDF download buttons appear right here.</span>
          </li>
        </ol>
        <button
          type="button"
          onClick={recheck}
          disabled={isValidating}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-ink/5 disabled:opacity-60"
        >
          <RefreshCw aria-hidden="true" className={isValidating ? 'size-4 animate-spin' : 'size-4'} />
          {isValidating ? 'Checking…' : 'Check again'}
        </button>
      </div>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Taking longer than expected? If you were charged and this page stays here, email{' '}
        <a
          href={`mailto:${PRODUCT.supportEmail}?subject=${encodeURIComponent('Help with my AI Hero Kit order')}`}
          className="font-medium text-ink underline underline-offset-2 hover:text-primary"
        >
          {PRODUCT.supportEmail}
        </a>{' '}
        with your PayMongo receipt.
      </p>
    </div>
  )
}
