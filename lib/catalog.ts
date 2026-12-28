// ─── Individual ebooks ────────────────────────────────────────────────────────

export const EBOOKS = [
  {
    id: 'ai-hero-playbook',
    slug: 'playbook',
    index: '01',
    name: 'The AI Hero Playbook',
    tagline: 'The method.',
    description:
      'The core guide to using AI for real work. Learn the five-part brief, how to push back on a draft, how to make AI sound like you, and how to turn one-off wins into repeatable systems.',
    price: 299,
    compareAtPrice: 499,
    currency: 'PHP',
    pages: 60,
    chapters: 8,
    prompts: 32,
    cover: '/images/books/playbook-cover.png',
    color: 'bg-primary',
    accentText: 'text-primary',
    accentBg: 'bg-primary/10',
    tag: 'Best seller',
    bullets: [
      '8 short chapters, each with a prompt lab',
      'Beginner vs. hero rewrites of the same task',
      '4 printable toolkits including a 30-day plan',
      'The five-part prompt structure you can memorise',
    ],
    filename: 'the-ai-hero-playbook.pdf',
  },
  {
    id: 'prompt-vault',
    slug: 'vault',
    index: '02',
    name: 'The Prompt Vault',
    tagline: 'The library.',
    description:
      '120 copy-paste prompts for the work you actually do, grouped into twelve categories so you can find the right starting point in seconds — no blank page, ever.',
    price: 199,
    compareAtPrice: 349,
    currency: 'PHP',
    pages: 28,
    chapters: 12,
    prompts: 120,
    cover: '/images/books/vault-cover.png',
    color: 'bg-coral',
    accentText: 'text-coral',
    accentBg: 'bg-coral/10',
    tag: 'Most prompts',
    bullets: [
      'Writing, marketing, social, sales, research, ops',
      'Strategy, money, support, coding, career, everyday',
      'Every prompt uses clear [brackets] to adapt fast',
      '12 categories, numbered and ready to copy',
    ],
    filename: 'the-prompt-vault.pdf',
  },
  {
    id: 'hero-workflow-deck',
    slug: 'workflows',
    index: '03',
    name: 'The Hero Workflow Deck',
    tagline: 'The systems.',
    description:
      'Twelve repeatable chains for the tasks you do every week: proposals, research digests, decision memos, content repurposing, meeting follow-ups, and more.',
    price: 199,
    compareAtPrice: 349,
    currency: 'PHP',
    pages: 16,
    chapters: 12,
    prompts: 12,
    cover: '/images/books/workflows-cover.png',
    color: 'bg-sage',
    accentText: 'text-forest',
    accentBg: 'bg-sage/30',
    tag: 'Save hours weekly',
    bullets: [
      'When to use each workflow and why it works',
      'A four-step chain and a starter prompt per workflow',
      'A hero move to keep the judgment human',
      'Covers proposals, research, content, meetings & more',
    ],
    filename: 'the-hero-workflow-deck.pdf',
  },
  {
    id: 'ai-voice-guide',
    slug: 'voice',
    index: '04',
    name: 'The AI Voice Guide',
    tagline: 'Your tone, amplified.',
    description:
      'Stop sounding like a robot. This guide teaches you how to train AI on your writing style, build a personal tone profile, and produce output that actually sounds like you wrote it.',
    price: 199,
    compareAtPrice: 349,
    currency: 'PHP',
    pages: 24,
    chapters: 6,
    prompts: 28,
    cover: '/images/books/playbook-cover.png',
    color: 'bg-accent',
    accentText: 'text-accent',
    accentBg: 'bg-accent/10',
    tag: 'New',
    bullets: [
      'Build a personal tone profile in under 30 minutes',
      '6 chapters on voice, style, and brand consistency',
      '28 prompts for writing, editing, and tone-matching',
      'Works with ChatGPT, Claude, Gemini, and Copilot',
    ],
    filename: 'the-ai-voice-guide.pdf',
  },
  {
    id: 'decision-memo-kit',
    slug: 'decisions',
    index: '05',
    name: 'The Decision Memo Kit',
    tagline: 'Think clearer, decide faster.',
    description:
      'A focused playbook for using AI to think through hard choices — from hiring decisions to strategy pivots. Structured frameworks, not vague advice.',
    price: 199,
    compareAtPrice: 349,
    currency: 'PHP',
    pages: 20,
    chapters: 5,
    prompts: 22,
    cover: '/images/books/vault-cover.png',
    color: 'bg-secondary',
    accentText: 'text-ink',
    accentBg: 'bg-secondary/50',
    tag: 'For leaders',
    bullets: [
      '5 decision frameworks you can run in one session',
      '22 prompts for analysis, trade-offs, and risk review',
      'Pre-mortem, devil\'s advocate, and second-order thinking',
      'Works for solo founders and team leads alike',
    ],
    filename: 'the-decision-memo-kit.pdf',
  },
] as const

export type Ebook = (typeof EBOOKS)[number]

// ─── Bundle ───────────────────────────────────────────────────────────────────

export const BUNDLE = {
  id: 'ai-hero-kit',
  name: 'The Complete AI Hero Kit',
  tagline: 'All 5 ebooks. One unfair advantage.',
  description:
    'Every ebook in the collection — the Playbook, Prompt Vault, Workflow Deck, Voice Guide, and Decision Memo Kit — in one instant download. The complete system for going from AI beginner to power user.',
  price: 499,
  compareAtPrice: 1745,
  currency: 'PHP',
  cover: '/images/books/playbook-cover.png',
  includes: EBOOKS.map((b) => ({ name: b.name, pages: b.pages })),
  totalPages: 147,
  totalPrompts: 214,
} as const

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString('en-PH')}`
}

export function ebookById(id: string) {
  return EBOOKS.find((b) => b.id === id) ?? null
}
