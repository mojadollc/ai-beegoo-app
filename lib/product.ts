export const PRODUCT = {
  id: 'ai-hero-kit',
  version: '2026-01',
  name: 'The AI Hero Kit',
  author: 'Beegoo AI',
  price: 499,
  compareAtPrice: 899,
  currency: 'PHP',
  priceInCentavos: 49900,
  pages: 104,
  prompts: 164,
  workflows: 12,
  siteUrl: 'https://ai-prompt.beegoo.app',
  supportEmail: 'hello@beegoo.app',
  paymentMethods: ['GCash', 'Maya', 'QR Ph', 'Card'],
} as const

export const DOWNLOAD_FILES = [
  {
    id: 'playbook',
    filename: 'the-ai-hero-playbook.pdf',
    title: 'The AI Hero Playbook',
    pages: 60,
    label: 'The core playbook',
    meta: '60 pages · PDF',
  },
  {
    id: 'vault',
    filename: 'the-prompt-vault.pdf',
    title: 'The Prompt Vault',
    pages: 28,
    label: 'The prompt library',
    meta: '28 pages · PDF',
  },
  {
    id: 'workflows',
    filename: 'the-hero-workflow-deck.pdf',
    title: 'The Hero Workflow Deck',
    pages: 16,
    label: 'The workflow deck',
    meta: '16 pages · PDF',
  },
] as const

export type DownloadFileId = (typeof DOWNLOAD_FILES)[number]['id']

export function getDownloadFile(id: string) {
  return DOWNLOAD_FILES.find((file) => file.id === id)
}

export const KIT_BOOKS = [
  {
    id: 'playbook',
    index: '01',
    title: 'The AI Hero Playbook',
    meta: '60 pages · 8 chapters · 32 prompt labs',
    tag: 'The method',
    cover: '/images/books/playbook-cover.png',
    description:
      'The core guide. Learn the five-part brief, how to push back on a draft, how to make AI sound like you, and how to turn one-off wins into systems.',
    bullets: ['8 short chapters, each with a prompt lab', 'Beginner vs. hero rewrites of the same task', '4 toolkits, including a 30-day practice plan'],
  },
  {
    id: 'vault',
    index: '02',
    title: 'The Prompt Vault',
    meta: '28 pages · 12 categories · 120 prompts',
    tag: 'The library',
    cover: '/images/books/vault-cover.png',
    description:
      '120 copy-paste prompts for the work you actually do, grouped into twelve categories so you can find the right starting point in seconds.',
    bullets: ['Writing, marketing, social, sales, research, ops', 'Strategy, money, support, coding, career, everyday', 'Every prompt uses clear [brackets] to adapt'],
  },
  {
    id: 'workflows',
    index: '03',
    title: 'The Hero Workflow Deck',
    meta: '16 pages · 12 workflows · 12 starter prompts',
    tag: 'The systems',
    cover: '/images/books/workflows-cover.png',
    description:
      'Twelve repeatable chains for the tasks you do every week: proposals, research digests, decision memos, content repurposing, meeting follow-ups, and more.',
    bullets: ['When to use each workflow', 'A four-step chain and a starter prompt', 'A hero move to keep the judgment human'],
  },
] as const

export const PREVIEW_PAGES = [
  {
    src: '/images/preview/01-cover.png',
    title: 'The AI Hero Playbook',
    kicker: 'Cover',
    description:
      'The kit starts with one clear argument: you do not need to be technical. You need to be clear.',
  },
  {
    src: '/images/preview/02-the-prompt-is-a-brief.png',
    title: 'The Prompt Is a Brief',
    kicker: 'Chapter 1 · Page 7',
    description:
      'Why “write me a post” rarely works, and how briefing a new hire changes the way you ask.',
  },
  {
    src: '/images/preview/03-the-five-part-prompt.png',
    title: 'The Five-Part Prompt',
    kicker: 'Chapter 2 · Page 15',
    description:
      'Role, Context, Task, Format, Guardrails. A simple structure you can remember under deadline.',
  },
  {
    src: '/images/preview/04-beginner-vs-hero.png',
    title: 'Beginner vs. Hero',
    kicker: 'Chapter 2 · Page 16',
    description:
      'The same task written two ways, with a clear breakdown of what changed and why it works.',
  },
  {
    src: '/images/preview/05-prompt-lab.png',
    title: 'Four prompts to try before lunch',
    kicker: 'Chapter 4 · Page 29',
    description:
      'Every chapter ends with a prompt lab: four copy-ready prompts you can adapt on the spot.',
  },
  {
    src: '/images/preview/06-prompt-vault.png',
    title: 'Inside The Prompt Vault',
    kicker: 'The Prompt Vault · Page 4',
    description:
      '120 prompts across twelve categories, each numbered and ready to adapt with your own details.',
  },
  {
    src: '/images/preview/07-workflow-deck.png',
    title: 'Inside The Hero Workflow Deck',
    kicker: 'Workflow Deck · Page 4',
    description:
      'Twelve workflows that turn AI from a thing you open into a system you can run every week.',
  },
  {
    src: '/images/preview/08-thirty-day-plan.png',
    title: 'The 30-Day Practice Plan',
    kicker: 'Toolkit · Page 57',
    description:
      'A page a day for four weeks. No overwhelm, no 30-day challenge energy. Just one useful habit at a time.',
  },
] as const

export function formatPeso(amount: number) {
  return `₱${amount.toLocaleString('en-PH')}`
}
