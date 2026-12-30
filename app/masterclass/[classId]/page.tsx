import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/logo'
import { SiteFooter } from '@/components/site-footer'
import { MasterclassBuilder } from '@/components/masterclass-builder'
import { MasterclassGate } from '@/components/masterclass-gate'
import { MASTERCLASSES } from '@/lib/masterclass-data'

type Props = {
  params: Promise<{ classId: string }>
  searchParams: Promise<{ session_id?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { classId } = await params
  const cls = MASTERCLASSES.find((c) => c.id === classId)
  if (!cls) return { title: 'Not Found' }
  return {
    title: `${cls.title} Masterclass — Beegoo AI`,
    robots: { index: false, follow: false },
  }
}

export default async function MasterclassDashboardPage({ params, searchParams }: Props) {
  const { classId } = await params
  const { session_id } = await searchParams

  const cls = MASTERCLASSES.find((c) => c.id === classId)
  if (!cls) notFound()

  // Strip the function — only pass serializable data to client components
  const { promptTemplate: _, ...clsData } = cls

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-ink/10">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Logo />
          <Link
            href="/masterclass"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden />
            All classes
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <MasterclassGate sessionId={session_id ?? null} classId={classId}>
          <MasterclassBuilder classData={clsData} classId={classId} />
        </MasterclassGate>
      </main>

      <SiteFooter />
    </div>
  )
}
