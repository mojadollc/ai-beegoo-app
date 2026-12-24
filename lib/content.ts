export const CHAPTERS = [
  {
    number: '01',
    part: 1,
    title: 'The Prompt Is a Brief',
    thesis: 'Stop hunting for magic words. Start giving clear direction.',
  },
  {
    number: '02',
    part: 1,
    title: 'The Five-Part Prompt',
    thesis: 'A repeatable structure that turns a vague wish into a working brief.',
  },
  {
    number: '03',
    part: 1,
    title: 'Talk Back to the Machine',
    thesis: 'The first answer is a draft, not a verdict.',
  },
  {
    number: '04',
    part: 2,
    title: 'Make It Sound Like You',
    thesis: 'Good writing is clean. Great writing sounds like a person.',
  },
  {
    number: '05',
    part: 2,
    title: 'Think Better, Decide Clearer',
    thesis: 'Use AI to widen your view before you narrow it.',
  },
  {
    number: '06',
    part: 2,
    title: 'Turn Words into Deliverables',
    thesis: 'The output is not the deliverable. The usable artifact is.',
  },
  {
    number: '07',
    part: 3,
    title: 'Build Reusable Workflows',
    thesis: 'One good prompt saves a minute. One good workflow saves a week.',
  },
  {
    number: '08',
    part: 3,
    title: 'The AI Hero Operating System',
    thesis: 'The goal is better work with fewer blind spots, not more tabs.',
  },
] as const

export const PARTS = [
  {
    number: '01',
    label: 'Part one',
    title: 'Get fluent',
    summary: 'Learn the brief, the five parts, and the conversation that turns a first draft into a good one.',
    chapters: ['01', '02', '03'],
  },
  {
    number: '02',
    label: 'Part two',
    title: 'Find your voice',
    summary: 'Make the output sound like you, think through hard choices, and shape words into things people can use.',
    chapters: ['04', '05', '06'],
  },
  {
    number: '03',
    label: 'Part three',
    title: 'Build your system',
    summary: 'Turn repeatable wins into workflows, then build the judgment that keeps the human in charge.',
    chapters: ['07', '08'],
  },
] as const

export const TOOLKITS = [
  { title: 'The Five-Part Prompt Card', note: 'A pocket template for fast, clear briefs.' },
  { title: 'The Hero Loop', note: 'Five moves to run when the work matters.' },
  { title: 'The 30-Day Practice Plan', note: 'Twenty minutes a day, one skill per week.' },
  { title: 'Before You Ship', note: 'Ten checks before your name goes on it.' },
] as const

export const PROMPT_EXAMPLE = {
  beginner: 'Write me a social media post about our new product.',
  hero:
    'You are a social media writer for a small skincare brand in Manila. We just launched a lightweight sunscreen for office workers who hate sticky lotion. Write three Instagram captions, each under 25 words: warm, a little witty, with one clear reason to try it. Avoid medical claims.',
  parts: [
    { label: 'Role', color: 'bg-paper' },
    { label: 'Context', color: 'bg-sage' },
    { label: 'Task', color: 'bg-coral' },
    { label: 'Format', color: 'bg-primary' },
    { label: 'Guardrails', color: 'bg-paper' },
  ],
} as const

export const FAQS = [
  {
    question: 'Can I buy just one ebook or do I need the bundle?',
    answer:
      'You can buy any ebook individually. Each one stands alone and delivers value on its own. The Complete AI Hero Kit bundle gives you all five at a steep discount — ₱499 instead of ₱1,095 if bought separately.',
  },
  {
    question: 'How do I get the files after paying?',
    answer:
      'After PayMongo confirms your payment, you are redirected to a private download page with your PDF or PDFs. PayMongo also emails a receipt to the address you use at checkout. Save the files to your device once you download them.',
  },
  {
    question: 'What payment methods can I use?',
    answer:
      'Checkout is powered by PayMongo and accepts GCash, Maya, QR Ph, and major credit or debit cards. Prices are in Philippine pesos (PHP) and charged once.',
  },
  {
    question: 'Which ebook should I start with?',
    answer:
      'Start with The AI Hero Playbook if you want the full method from scratch. Start with The Prompt Vault if you just need copy-paste prompts right now. The Workflow Deck is best once you have the basics and want to build repeatable systems.',
  },
  {
    question: 'Which AI tools do these ebooks cover?',
    answer:
      'All ebooks are tool-agnostic. The methods and prompts work in ChatGPT, Claude, Gemini, Copilot, Cursor, and any chat-based assistant. Models will change; the thinking about briefs, iteration, and verification does not.',
  },
  {
    question: 'Can I read the PDFs on my phone or print them?',
    answer:
      'Yes. All PDFs are A4 and designed to read comfortably on a phone, tablet, or laptop. They also print cleanly if you like a physical copy beside your desk.',
  },
  {
    question: 'Is this a subscription?',
    answer:
      'No. Every purchase is a one-time payment. There are no recurring charges and the PDFs are yours to keep forever.',
  },
  {
    question: 'Can I use the prompts for client work?',
    answer:
      'Yes. Adapt them for your own work and for client projects. The only thing you cannot do is resell, repackage, or share the PDFs or prompt library as your own product.',
  },
  {
    question: 'What is your refund policy?',
    answer:
      'Because these are digital files delivered immediately, all sales are final once the download page is accessed. If something is wrong with your order, email hello@beegoo.app and we will sort it out.',
  },
] as const
