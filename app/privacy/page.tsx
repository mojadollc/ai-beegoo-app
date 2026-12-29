import type { Metadata } from 'next'
import { LegalShell } from '@/components/legal-shell'
import { PRODUCT } from '@/lib/product'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Beegoo AI collects, uses, and protects your personal information when you buy or browse The AI Hero Kit — AI prompt ebooks for Filipino professionals.',
  alternates: { canonical: '/privacy' },
  robots: { index: true, follow: true },
}

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy policy" updated="December 24, 2026">
      <section>
        <h2>Overview</h2>
        <p>
          This policy explains how Beegoo AI (“we”, “us”) handles personal information when you visit{' '}
          {PRODUCT.siteUrl.replace('https://', '')} or buy The AI Hero Kit. We keep data collection
          to what is needed to sell, deliver, and support a digital product. We do not sell your
          personal information.
        </p>
      </section>

      <section>
        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Checkout information.</strong> Payments are processed by PayMongo. PayMongo
            collects the name, email address, billing details, and payment method you provide. We
            receive confirmation details such as your reference number, payment status, amount, and
            the email address associated with the payment. We do not receive or store full card
            numbers.
          </li>
          <li>
            <strong>Order verification.</strong> Before sending you to PayMongo, we store the checkout
            session ID in a short-lived, HttpOnly cookie on this site. When you return, our server
            uses that ID to ask PayMongo whether the payment succeeded and to create a private,
            time-limited download link. We do not maintain a customer account database.
          </li>
          <li>
            <strong>Support messages.</strong> If you email us, we receive your email address and
            whatever you include in the message.
          </li>
          <li>
            <strong>Technical data.</strong> Our hosting provider, Vercel, may process standard
            server logs such as IP address, browser type, and request times for security and
            reliability. In production we may use aggregate, cookieless traffic analytics. We do not
            run advertising trackers on this site.
          </li>
        </ul>
      </section>

      <section>
        <h2>How we use information</h2>
        <ul>
          <li>To confirm payment and deliver your PDF downloads.</li>
          <li>To send transactional emails through PayMongo, such as your receipt.</li>
          <li>To prevent fraud, abuse, and duplicate checkout attempts.</li>
          <li>To answer support requests and resolve order problems.</li>
          <li>To keep required business or tax records and comply with the law.</li>
        </ul>
      </section>

      <section>
        <h2>Who we share it with</h2>
        <p>
          We share information only with service providers that help us run the store: PayMongo for
          payment processing and receipts, and Vercel for hosting and infrastructure. They process
          information under their own terms and privacy policies. We may also disclose information
          if required by law or to protect the rights and security of Beegoo AI, our customers, or
          others.
        </p>
      </section>

      <section>
        <h2>Retention</h2>
        <p>
          We do not keep a database of customer accounts. Order references and technical logs are
          kept only as long as needed for delivery, security, accounting, and legal obligations.
          Support emails are kept for as long as needed to handle your request and maintain business
          records. The checkout cookie and private download links expire after seven days; reopening
          your order page while the cookie is active issues a fresh link.
        </p>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          The site uses HTTPS, servers verify every payment directly with PayMongo, and downloads
          are protected by signed, time-limited links stored outside the public folder. No method of
          transmission or storage is completely secure, so we cannot promise absolute security.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>
          Under the Philippine Data Privacy Act of 2012 (Republic Act No. 10173), you may have the
          right to be informed, to access, correct, or erase your personal information, and to
          object to certain processing. To make a request, email{' '}
          <a href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>. We may need to verify
          your identity before acting. You can also raise concerns with the National Privacy
          Commission of the Philippines.
        </p>
      </section>

      <section>
        <h2>International transfers and children</h2>
        <p>
          Our providers may process information outside the Philippines. This site is not directed
          to children under 13, and we do not knowingly collect their personal information.
        </p>
      </section>

      <section>
        <h2>Changes and contact</h2>
        <p>
          We may update this policy as the store changes. The date at the top shows the latest
          revision. Questions? Email{' '}
          <a href={`mailto:${PRODUCT.supportEmail}`}>{PRODUCT.supportEmail}</a>.
        </p>
      </section>
    </LegalShell>
  )
}
