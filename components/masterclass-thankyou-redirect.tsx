'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function MasterclassThankYouRedirect({ sessionId }: { sessionId: string }) {
  const router = useRouter()

  useEffect(() => {
    const redirect = sessionStorage.getItem('mc_redirect')
    if (!redirect) return
    sessionStorage.removeItem('mc_redirect')
    // Small delay so OrderStatus can start its own verify call first
    const t = setTimeout(() => {
      router.replace(`${redirect}?session_id=${encodeURIComponent(sessionId)}`)
    }, 800)
    return () => clearTimeout(t)
  }, [sessionId, router])

  return null
}
