'use client'

import { useEffect } from 'react'

export function VisitorTracker() {
  useEffect(() => {
    // Fire once per session
    if (sessionStorage.getItem('vt')) return
    sessionStorage.setItem('vt', '1')

    fetch('/api/admin/visitors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: window.location.pathname,
        referrer: document.referrer || null,
        userAgent: navigator.userAgent,
      }),
    }).catch(() => {})
  }, [])

  return null
}
