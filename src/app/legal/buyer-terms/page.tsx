import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Setup Marketplace Buyer Terms · Rise OS',
}

export default function BuyerTermsPage() {
  return (
    <article className="space-y-5 text-sm text-gray-300 leading-relaxed">
      <header>
        <h2 className="text-white font-black text-xl">Buyer Terms</h2>
        <p className="text-gray-500 text-xs mt-1">Last updated: 30 December 2026</p>
      </header>

      <p>
        These terms apply when you buy a car setup on the Rise OS Setup Marketplace. By paying,
        you agree to these terms.
      </p>

      <section className="space-y-2">
        <h3 className="text-white font-bold">1. What you buy</h3>
        <p>
          You buy a licence to use one car setup for your own driving. The setup values unlock in
          the app right after your payment.
        </p>
        <p>
          Do not share, publish, resell or give away a setup you bought. Other drivers who want it
          must buy it from the seller.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">2. Who sells to you</h3>
        <p>
          The seller is the merchant for your purchase. Stripe takes your card payment on the
          seller&apos;s behalf. Rise OS runs the marketplace and keeps a platform fee from the
          seller, not from you.
        </p>
        <p>
          The price you see is the price you pay. Your bank may add currency or card fees.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">3. Card payments</h3>
        <p>
          Card payments go through Stripe Checkout. Rise OS does not see or store your full card
          number. If a payment fails or a checkout expires, the setup stays locked.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">4. Refunds and problems</h3>
        <p>
          Refunds are handled by the seller through Stripe. If the setup does not match the
          listing, does not unlock, or you cannot use it, ask for help from the seller using the
          details on your Stripe receipt. Read the{' '}
          <Link href="/legal/refund-policy" className="text-[#E8284A] underline">
            Refund Policy
          </Link>{' '}
          for the full rules.
        </p>
        <p>
          If you ask your card issuer to reverse a payment, the setup stays locked while the
          dispute is open. The seller decides how to answer the dispute through Stripe.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">5. No promise of results</h3>
        <p>
          Setups are driving advice for a sim racing game. A setup may not fit every car, track or
          game version. Rise OS does not promise that a setup will make you faster or help you
          win.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">6. Your consumer rights</h3>
        <p>
          Nothing in these terms takes away rights you have under the consumer law where you
          live. If these terms conflict with that law, the law wins.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">7. Changes</h3>
        <p>
          Rise OS may update these terms. The date at the top shows when they last changed.
          Changes apply to purchases made after the update.
        </p>
      </section>

      <p className="text-gray-500 text-xs">
        See also the{' '}
        <Link href="/legal/seller-terms" className="text-[#E8284A] underline">
          Seller Terms
        </Link>
        .
      </p>
    </article>
  )
}
