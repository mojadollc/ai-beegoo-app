'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck } from 'lucide-react'
import type { StorefrontProduct, StorefrontBundle } from '@/lib/storefront-types'

type Buyer = {
  initials: string
  name: string
  phone: string
  location: string
  item: string
  ago: string
}

const BUYER_TEMPLATES = [
  { initials: 'MS', name: 'Maria S.',    phone: '0917****432', location: 'Quezon City'   },
  { initials: 'RD', name: 'Rodel D.',   phone: '0999****158', location: 'Cebu City'      },
  { initials: 'JA', name: 'Jasmine A.', phone: '0926****774', location: 'Davao City'     },
  { initials: 'CB', name: 'Carlo B.',   phone: '0945****391', location: 'Makati'         },
  { initials: 'LP', name: 'Liza P.',    phone: '0912****867', location: 'Iloilo City'    },
  { initials: 'NK', name: 'Noel K.',    phone: '0998****203', location: 'Batangas'       },
  { initials: 'SG', name: 'Sheila G.',  phone: '0933****519', location: 'CDO'            },
  { initials: 'MA', name: 'Mark A.',    phone: '0956****084', location: 'Pasig City'     },
  { initials: 'TL', name: 'Tanya L.',   phone: '0921****647', location: 'Taguig'         },
  { initials: 'BM', name: 'Bryan M.',   phone: '0977****312', location: 'Pampanga'       },
  { initials: 'AC', name: 'Ana C.',     phone: '0906****758', location: 'Laguna'         },
  { initials: 'JV', name: 'Jose V.',    phone: '0961****923', location: 'Zamboanga'      },
  { initials: 'RR', name: 'Rica R.',    phone: '0915****446', location: 'Bacolod'        },
  { initials: 'DT', name: 'Dante T.',   phone: '0942****189', location: 'General Santos' },
  { initials: 'GN', name: 'Grace N.',   phone: '0908****537', location: 'Antipolo'       },
  { initials: 'EF', name: 'Edwin F.',   phone: '0971****862', location: 'Baguio City'    },
  { initials: 'VL', name: 'Vina L.',    phone: '0935****274', location: 'Leyte'          },
  { initials: 'PO', name: 'Paolo O.',   phone: '0953****691', location: 'Cavite'         },
]

const AGOS = [
  'Kakaibili lang',
  '2 minuto ang nakalipas',
  '5 minuto ang nakalipas',
  '8 minuto ang nakalipas',
  '12 minuto ang nakalipas',
  '15 minuto ang nakalipas',
  '18 minuto ang nakalipas',
  '22 minuto ang nakalipas',
  '25 minuto ang nakalipas',
  '31 minuto ang nakalipas',
  '35 minuto ang nakalipas',
  '40 minuto ang nakalipas',
  '45 minuto ang nakalipas',
  '52 minuto ang nakalipas',
  '1 oras ang nakalipas',
  '2 oras ang nakalipas',
]

const COLORS = [
  { bg: 'bg-violet-100',  text: 'text-violet-700',  ring: 'border-violet-200',  shield: 'text-violet-500' },
  { bg: 'bg-rose-100',    text: 'text-rose-700',    ring: 'border-rose-200',    shield: 'text-rose-500' },
  { bg: 'bg-amber-100',   text: 'text-amber-700',   ring: 'border-amber-200',   shield: 'text-amber-500' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700', ring: 'border-emerald-200', shield: 'text-emerald-500' },
  { bg: 'bg-sky-100',     text: 'text-sky-700',     ring: 'border-sky-200',     shield: 'text-sky-500' },
  { bg: 'bg-pink-100',    text: 'text-pink-700',    ring: 'border-pink-200',    shield: 'text-pink-500' },
  { bg: 'bg-indigo-100',  text: 'text-indigo-700',  ring: 'border-indigo-200',  shield: 'text-indigo-500' },
  { bg: 'bg-orange-100',  text: 'text-orange-700',  ring: 'border-orange-200',  shield: 'text-orange-500' },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pickColor(initials: string) {
  let hash = 0
  for (let i = 0; i < initials.length; i++) hash = initials.charCodeAt(i) + ((hash << 5) - hash)
  return COLORS[Math.abs(hash) % COLORS.length]
}

const SHOW_DELAY = 4_000
const VISIBLE_MS = 5_000
const INTERVAL_MS = 9_000

type Props = {
  products: StorefrontProduct[]
  bundle: StorefrontBundle | null
}

export function RecentBuyerToast({ products, bundle }: Props) {
  const [current, setCurrent] = useState<Buyer | null>(null)
  const [visible, setVisible] = useState(false)
  const queueRef = useRef<typeof BUYER_TEMPLATES>([])
  const indexRef = useRef(0)

  const itemNames = [
    ...products.map((p) => p.name),
    ...(bundle ? [bundle.name] : []),
  ]

  useEffect(() => {
    if (itemNames.length === 0) return
    queueRef.current = shuffle(BUYER_TEMPLATES)
    indexRef.current = 0

    function showNext() {
      if (indexRef.current >= queueRef.current.length) {
        const last = queueRef.current[queueRef.current.length - 1]
        let next = shuffle(BUYER_TEMPLATES)
        if (next[0].initials === last.initials) next = [...next.slice(1), next[0]]
        queueRef.current = next
        indexRef.current = 0
      }
      const template = queueRef.current[indexRef.current++]
      setCurrent({ ...template, item: pickRandom(itemNames), ago: pickRandom(AGOS) })
      setVisible(true)
      setTimeout(() => setVisible(false), VISIBLE_MS)
    }

    const initial = setTimeout(showNext, SHOW_DELAY)
    const interval = setInterval(showNext, INTERVAL_MS)
    return () => { clearTimeout(initial); clearInterval(interval) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemNames.join(',')])

  if (itemNames.length === 0) return null

  return (
    <div className="fixed bottom-[5.5rem] left-3 z-50 md:bottom-6 md:left-4 pointer-events-none">
      <AnimatePresence>
        {visible && current && (
          <motion.div
            key={current.initials + current.ago}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-paper/95 backdrop-blur-md shadow-[0_8px_32px_-8px_rgba(16,36,29,0.25)] px-4 py-3 max-w-[280px] sm:max-w-[300px] ${pickColor(current.initials).ring}`}
          >
            <div className={`size-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${pickColor(current.initials).bg}`}>
              <span className={`text-xs font-bold ${pickColor(current.initials).text}`}>{current.initials}</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-[0.8rem] font-semibold text-ink leading-tight">{current.name}</p>
                <span className="text-[0.65rem] text-muted-foreground">· {current.location}</span>
              </div>
              <p className="text-[0.72rem] text-muted-foreground mt-0.5 leading-snug">
                Bumili ng <span className="font-medium text-ink">{current.item}</span>
              </p>
              <p className="text-[0.65rem] text-muted-foreground mt-0.5">{current.phone}</p>
              <div className="flex items-center gap-1 mt-1.5">
                <ShieldCheck className={`size-3 shrink-0 ${pickColor(current.initials).shield}`} aria-hidden />
                <span className={`text-[0.62rem] font-medium ${pickColor(current.initials).shield}`}>{current.ago}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
