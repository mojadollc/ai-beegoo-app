import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalShell } from '@/components/legal-shell'
import { formatPeso, PRODUCT } from '@/lib/product'

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Terms and conditions for purchasing and using The AI Hero Kit — AI prompt ebooks by Beegoo AI. One-time purchase, instant PDF download, Philippine pesos.',
  alternates: { canonical: '/terms' },
  robots: { index: true, follow: true },
}

export default function TermsPage() {
  return (
    <LegalShell title="Terms of use" updated="December 24, 2026">
      <section>
        <h2>Overview</h2>
        <p>
          These Terms govern your purchase and use of The AI Hero Kit from Beegoo AI at{' '}
          {PRODUCT.siteUrl.replace('https://', '')}. By buying, downloading, or using the files, you
          agree to these Terms. If you do not agree, do not purchase or use the product.
        </p>
      </section>

      <section>
        <h2>The product</h2>
        <p>
          The AI Hero Kit is a digital product made up of three PDFs: The AI Hero Playbook (60
          pages), The Prompt Vault (28 pages), and The Hero Workflow Deck (16 pages). The files
          contain educational content, frameworks, example prompts, and workflows. Page and prompt
          counts describe the edition sold on this page.
        </p>
      </section>

      <section>
        <h2>Price and payment</h2>
        <p>
          The kit is sold as a one-time purchase for {formatPeso(PRODUCT.price)} in Philippine pesos.
          The regular price shown is {formatPeso(PRODUCT.compareAtPrice)}. Payments are processed by
          PayMongo using the methods available at checkout. You authorize us and PayMongo to charge
          the total shown at checkout. Prices may change for future purchases, but changes do not
          affect orders already paid for.
        </p>
      </section>

      <section>
        <h2>Delivery</h2>
        <p>
          After PayMongo confirms your payment, you are redirected to a private download page with
          all three PDFs. PayMongo also emails a receipt to the address you enter at checkout. For
          security, download links expire after seven days, so save your files once downloaded. If
          you are charged but do not receive access, email{' '}
          <a href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a> with your receipt and
          we will resolve it.
        </p>
      </section>

      <section>
        <h2>License and acceptable use</h2>
        <p>
          When you buy the kit, you receive a personal, non-exclusive, non-transferable license to
          download and read the PDFs and to use and adapt the prompts and workflows in your own work
          and client projects. You may not:
        </p>
        <ul>
          <li>Resell, sublicense, share, or give away the PDFs or any substantial part of them.</li>
          <li>Repackage the prompts or workflows as a competing product, template pack, or course.</li>
          <li>Remove copyright, attribution, or license notices from the files.</li>
          <li>Claim authorship of the playbook, its frameworks, or its original text.</li>
        </ul>
        <p>
          If you want to share the kit with a team or use it in a training program, email us to ask
          about a team license.
        </p>
      </section>

      <section id="refunds">
        <h2>Refund policy</h2>
        <p>
          Because the PDFs are digital files delivered immediately, all sales are final once the
          download page is accessed. If you were charged twice, charged without receiving access, or
          received a faulty file, email{' '}
          <a href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a> within 7 days and we
          will investigate and make it right. Nothing in this policy limits rights you have under
          applicable consumer law.
        </p>
      </section>

      <section>
        <h2>AI tools and results</h2>
        <p>
          The playbook discusses third-party AI tools that we do not control and that change often.
          Prompts are examples for learning, not guarantees of a particular output or business
          result. AI outputs can be inaccurate or incomplete. You are responsible for checking
          facts, protecting private information, respecting third-party rights, and reviewing any
          work before you use or publish it. The kit is educational content, not legal, financial,
          medical, or other professional advice.
        </p>
      </section>

      <section>
        <h2>Intellectual property</h2>
        <p>
          The playbook, prompt vault, workflow deck, designs, text, and brand are owned by Beegoo AI
          and protected by applicable intellectual property laws. Except for the license described
          above, no rights are transferred to you. The names of other tools and platforms belong to
          their respective owners.
        </p>
      </section>

      <section>
        <h2>Limitation of liability</h2>
        <p>
          To the fullest extent allowed by law, Beegoo AI is not liable for indirect, incidental, or
          consequential losses, or for lost profits, revenue, or data arising from your use of the
          kit. Our total liability for any claim relating to a purchase is limited to the amount you
          paid for it.
        </p>
      </section>

      <section>
        <h2>Third-party services</h2>
        <p>
          Checkout is provided by PayMongo and hosting by Vercel. Their services are subject to their
          own terms and privacy policies. We are not responsible for interruptions or acts of those
          providers, though we will help you resolve order issues that affect delivery.
        </p>
      </section>

      <section>
        <h2>Changes, governing law, and contact</h2>
        <p>
          We may update these Terms as the product or store changes; the date above shows the latest
          revision. These Terms are governed by the laws of the Republic of the Philippines, and
          disputes are subject to the competent courts there. Questions about these Terms? Email{' '}
          <a href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>. See also our{' '}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </section>
    </LegalShell>
  )
}
