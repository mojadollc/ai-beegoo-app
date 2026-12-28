'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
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
import { DOWNLOAD_FILES, KIT_BOOKS, PRODUCT, type DownloadFileId } from '@/lib/product'

type VerifyResponse = {
  paid: boolean
  reference?: string
  expiresAt?: string
  downloads?: Record<DownloadFileId, string>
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

const STEP_LABELS: Record<DownloadFileId, string> = {
  playbook: 'Download playbook',
  vault: 'Download vault',
  workflows: 'Download deck',
}

const COVER_BY_FILE = Object.fromEntries(KIT_BOOKS.map((book) => [book.id, book.cover])) as Record<
  DownloadFileId,
  string
>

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
    setWaitCycle((cycle) => cycle + 1)
    void mutate()
  }

  const downloads = data && data.paid ? data.downloads : undefined

  if (downloads) {
    return (
      <div>
        <div className="flex items-center gap-3">
          <FiveBars />
          <p className="eyebrow text-primary">Order complete</p>
        </div>
        <h1 className="mt-5 max-w-3xl text-balance font-serif text-[clamp(2.6rem,5.8vw,4.5rem)] leading-[0.94] tracking-[-0.025em] text-ink">
          You’re in. <em className="italic text-primary">Your kit is ready.</em>
        </h1>
        <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-foreground">
          PayMongo confirmed your payment
          {data?.reference ? (
            <>
              {' '}
              under reference <span className="font-medium text-ink">{data.reference}</span>
            </>
          ) : null}
          . Download all three PDFs below and save them somewhere you will find them again.
        </p>

        <div className="mt-8 flex items-start gap-3 rounded-[1.25rem] border border-ink/10 bg-secondary/45 px-4 py-3.5 text-sm leading-relaxed text-ink">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <p>
            PayMongo is sending a receipt to the email you used at checkout. If you do not see it in a
            few minutes, check your promotions or spam folder.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {DOWNLOAD_FILES.map((file, index) => {
            const href = downloads[file.id]
            if (!href) return null

            return (
              <article
                key={file.id}
                className="flex flex-col rounded-[1.5rem] border border-ink/10 bg-card p-5 shadow-[0_22px_50px_-38px_rgba(16,36,29,0.4)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="w-[34%] max-w-[112px] rounded-md bg-sage/45 p-2.5">
                    <Image
                      src={COVER_BY_FILE[file.id]}
                      alt={`Cover of ${file.title}`}
                      width={900}
                      height={1273}
                      sizes="120px"
                      className="h-auto w-full -rotate-2 rounded-[2px] shadow-[0_12px_20px_-10px_rgba(16,36,29,0.65)]"
                    />
                  </div>
                  <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    PDF {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <p className="eyebrow mt-5 text-primary">{file.label}</p>
                <h2 className="mt-2 font-serif text-[1.75rem] leading-[1.03] tracking-[-0.01em] text-ink">
                  {file.title}
                </h2>
                <p className="mt-1.5 text-xs font-medium text-muted-foreground">{file.meta}</p>

                <a
                  href={href}
                  className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition-colors hover:bg-primary focus-visible:outline-ink"
                >
                  <ArrowDownToLine aria-hidden="true" className="size-4" />
                  {STEP_LABELS[file.id]}
                </a>
              </article>
            )
          })}
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-[1.5rem] border border-ink/10 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              These buttons use a private link that expires after seven days. Save each PDF to your
              device. Reopen this page within seven days if you need fresh links.
            </p>
          </div>
          <button
            type="button"
            onClick={recheck}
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

  if (error) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3">
          <FiveBars />
          <p className="eyebrow text-primary">One more step</p>
        </div>
        <h1 className="mt-5 text-balance font-serif text-[clamp(2.6rem,5.8vw,4.2rem)] leading-[0.94] tracking-[-0.025em] text-ink">
          We couldn’t confirm this order <em className="italic text-primary">just yet.</em>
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

        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
          You can also return to the kit and start checkout again. If a payment went through twice,
          email us and we will make it right.
        </p>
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
          We haven’t seen a completed payment <em className="italic text-primary">yet.</em>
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
            <span>You complete payment on PayMongo’s secure checkout page.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-base italic leading-none text-primary">02</span>
            <span>PayMongo confirms the payment to our server.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-serif text-base italic leading-none text-primary">03</span>
            <span>Your three PDF download buttons appear right here.</span>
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
