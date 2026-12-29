'use client'

import { motion } from 'framer-motion'
import { FiveBars } from '@/components/five-bars'
import { Reveal, SlideIn } from '@/components/motion'

const EASE: [number, number, number, number] = [0.21, 0.47, 0.32, 0.98]

type Testimonial = {
  name: string
  location: string
  lang: 'tagalog' | 'bisaya' | 'english'
  role: string
  avatar: string
  stars: number
  quote: string
  result: string
  tag: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Maricel T.',
    location: 'Quezon City',
    lang: 'tagalog',
    role: 'Freelance Content Writer',
    avatar: 'MT',
    stars: 5,
    quote:
      'Hindi ako makapaniwala na ganito kaganda ang output! Ginamit ko yung mga prompts para sa aking mga kliyente sa social media at ang daming nagustuhan. Dati, 3 oras ako gumagawa ng isang caption — ngayon, 10 minuto na lang. Sulit na sulit ang ₱499!',
    result: '10x mas mabilis ang trabaho ko. Nakakuha pa ako ng 3 bagong kliyente dahil sa kalidad ng content.',
    tag: 'Social Media Content',
  },
  {
    name: 'Rodel M.',
    location: 'Cebu City',
    lang: 'bisaya',
    role: 'Online Seller / Dropshipper',
    avatar: 'RM',
    stars: 5,
    quote:
      'Grabe kaayo ni siya! Gigamit nako ang mga prompts para sa akong product descriptions sa Shopee ug Facebook Marketplace. Ang akong sales nadoble sulod sa usa ka buwan. Ang mga prompt dili lang template — nagtutudlo gyud sila kung unsaon paghunahuna ang AI para mohatag og maayong tubag.',
    result: 'Nadoble ang sales sa Shopee. Ang product listings nako mas professional na karon.',
    tag: 'E-commerce / Dropshipping',
  },
  {
    name: 'Jasmine R.',
    location: 'Davao City',
    lang: 'bisaya',
    role: 'Virtual Assistant',
    avatar: 'JR',
    stars: 5,
    quote:
      'Bag-o pa lang ko nag-start isip VA ug wala ko kahibalo kung unsaon paggamit ang AI para sa trabaho. Ang Prompt Vault nagtabang nako kaayo — naa na ang tanan nga template para sa emails, reports, ug client communication. Ang akong mga kliyente nagpasalamat sa akong speed ug kalidad.',
    result: 'Nakakuha og 2 long-term clients sa unang buwan. Ang rate nako nisaka gikan ₱150 to ₱350/hr.',
    tag: 'Virtual Assistant',
  },
  {
    name: 'Carlo B.',
    location: 'Makati',
    lang: 'tagalog',
    role: 'Small Business Owner',
    avatar: 'CB',
    stars: 5,
    quote:
      'May sarili akong tindahan ng damit at dati, wala akong budget para sa marketing. Ginamit ko ang mga prompts para gumawa ng ads, email campaigns, at kahit yung product photos ko, pinaganda ko ang description gamit ang AI. Ang resulta? Tumaas ang aking online sales ng 40% sa loob ng 2 linggo.',
    result: '+40% online sales sa 2 linggo. Nakatipid pa ng ₱15,000/buwan sa marketing agency.',
    tag: 'Small Business Marketing',
  },
  {
    name: 'Liza P.',
    location: 'Iloilo City',
    lang: 'bisaya',
    role: 'Teacher / Content Creator',
    avatar: 'LP',
    stars: 5,
    quote:
      'Maestra ko ug nagsugod ko og YouTube channel para sa mga study tips. Ang Hero Workflow Deck nagtabang nako og plano ang akong content calendar, mag-script sa videos, ug mag-repurpose sa content para sa TikTok ug Facebook. Dili na ko mag-ubo-ubo kung unsa ang buhaton — naa na ang sistema.',
    result: '0 to 2,400 subscribers sa 3 buwan. Ang channel nako karon monetized na.',
    tag: 'Content Creation / YouTube',
  },
  {
    name: 'Mark A.',
    location: 'Pasig City',
    lang: 'tagalog',
    role: 'Graphic Designer',
    avatar: 'MA',
    stars: 5,
    quote:
      'Bilang designer, ginagamit ko ang AI para sa copywriting ng aking mga clients. Dati, hirap na hirap ako sa pagsulat ng brief at proposal. Ngayon, gamit ang mga prompts dito, mas malinaw na ang aking komunikasyon sa kliyente at mas mabilis kaming nagkakaintindihan. Ang bawat peso na ginastos ko dito, bumabalik ng sampung beses.',
    result: 'Mas mabilis ang project turnaround. Nakapag-onboard ng 5 bagong kliyente sa isang buwan.',
    tag: 'Freelance Design',
  },
  {
    name: 'Sheila G.',
    location: 'Cagayan de Oro',
    lang: 'bisaya',
    role: 'BPO / Work From Home',
    avatar: 'SG',
    stars: 5,
    quote:
      'Nag-apply ko og side hustle isip freelance writer samtang nag-trabaho sa BPO. Ang mga prompts nagtabang nako og sulat og articles, blog posts, ug SEO content nga akong gibaligya sa Upwork. Sa unang buwan, nakakuha na ko og $200 extra. Ang investment sa ebook, nabawi nako sa unang project pa lang.',
    result: '$200 extra income sa unang buwan. Karon full-time na ko sa freelancing.',
    tag: 'Freelance Writing / Upwork',
  },
  {
    name: 'Noel C.',
    location: 'Batangas',
    lang: 'tagalog',
    role: 'Real Estate Agent',
    avatar: 'NC',
    stars: 5,
    quote:
      'Sa real estate, ang lahat ay nakasalalay sa kung paano mo ipinakita ang property. Ginamit ko ang mga prompts para gumawa ng property descriptions, follow-up emails, at kahit yung mga script ko sa tawag. Ang aking closing rate tumaas ng 25%. Ito ang pinaka-praktikal na investment ko ngayong taon.',
    result: '+25% closing rate. Naibenta ang 3 properties na matagal nang nakatengga.',
    tag: 'Real Estate',
  },
]

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className={`size-3.5 ${i < count ? 'text-amber-400' : 'text-ink/15'}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

const LANG_BADGE: Record<Testimonial['lang'], string> = {
  tagalog: 'Tagalog',
  bisaya: 'Bisaya',
  english: 'English',
}

export function TestimonialsSection() {
  return (
    <section id="reviews" className="border-b border-ink/10 py-20 md:py-28 bg-secondary/20">
      <div className="wrap">
        <SlideIn from="left">
          <div className="flex items-center gap-3 mb-3">
            <FiveBars />
            <p className="eyebrow text-muted-foreground">Mga Review</p>
          </div>
          <h2 className="text-balance font-serif text-[clamp(2.2rem,5vw,3.8rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            Ano ang sinasabi ng{' '}
            <em className="italic text-primary">mga bumili.</em>
          </h2>
          <p className="mt-4 max-w-xl text-[1rem] leading-relaxed text-muted-foreground">
            Tunay na mga resulta mula sa mga Pilipino na ginamit ang mga prompts para kumita at mapabilis ang trabaho.
          </p>
        </SlideIn>

        {/* Summary bar */}
        <Reveal delay={0.1}>
          <div className="mt-8 mb-10 flex flex-wrap items-center gap-4 rounded-2xl border border-ink/10 bg-paper px-5 py-4">
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-[2.5rem] leading-none text-ink">5.0</span>
              <div>
                <Stars count={5} />
                <p className="mt-1 text-xs text-muted-foreground">{TESTIMONIALS.length} verified reviews</p>
              </div>
            </div>
            <div className="h-8 w-px bg-ink/10 hidden sm:block" />
            <div className="flex flex-wrap gap-2">
              {['Social Media', 'E-commerce', 'Freelancing', 'Content Creation', 'Real Estate'].map((tag) => (
                <span key={tag} className="rounded-full border border-ink/10 bg-secondary/50 px-3 py-1 text-xs font-medium text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Cards grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.07, ease: EASE }}
              className="flex flex-col rounded-2xl border border-ink/10 bg-paper p-5 shadow-[0_2px_16px_-8px_rgba(16,36,29,0.1)]"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="size-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-primary">{t.avatar}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink leading-tight">{t.name}</p>
                    <p className="text-[0.65rem] text-muted-foreground">{t.location} · {t.role}</p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wide ${
                  t.lang === 'bisaya' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {LANG_BADGE[t.lang]}
                </span>
              </div>

              <Stars count={t.stars} />

              {/* Quote */}
              <p className="mt-3 text-[0.82rem] leading-relaxed text-muted-foreground flex-1">
                "{t.quote}"
              </p>

              {/* Result */}
              <div className="mt-4 rounded-xl bg-primary/6 border border-primary/10 px-3 py-2.5">
                <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-primary mb-0.5">Resulta</p>
                <p className="text-[0.78rem] font-medium text-ink leading-snug">{t.result}</p>
              </div>

              {/* Tag */}
              <span className="mt-3 self-start rounded-full bg-secondary/60 px-2.5 py-0.5 text-[0.62rem] font-medium text-muted-foreground">
                {t.tag}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
