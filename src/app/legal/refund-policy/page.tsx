import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Setup Marketplace Refund Policy · Rise OS',
}

export default function RefundPolicyPage() {
  return (
    <article className="space-y-5 text-sm text-gray-300 leading-relaxed">
      <header>
        <h2 className="text-white font-black text-xl">Refund Policy</h2>
        <p className="text-gray-500 text-xs mt-1">Last updated: 30 December 2026</p>
      </header>

      <p>
        This policy explains how refunds work for car setups sold on the Rise OS Setup Marketplace.
        It applies to buyers and sellers.
      </p>

      <section className="space-y-2">
        <h3 className="text-white font-bold">1. Digital items</h3>
        <p>
          A setup is a digital item. Its values unlock as soon as the payment succeeds. The setup
          locks again if the sale is fully refunded or reversed.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">2. How to ask for a refund</h3>
        <p>
          If the setup does not match the listing, does not unlock, or you cannot use it, contact
          the seller using the details on your Stripe receipt. Give your purchase date, the
          listing name and what went wrong. You can also ask Rise OS support for help passing the
          request to the seller.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">3. Who pays the refund</h3>
        <p>
          The seller issues refunds through Stripe on the seller&apos;s own account. The seller is
          the merchant for the sale. Rise OS does not fund refunds and does not take on seller
          losses.
        </p>
        <p>
          If the seller&apos;s Stripe balance is too low, Stripe may charge the seller&apos;s bank
          account or hold the seller&apos;s balance.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">4. Full and partial refunds</h3>
        <p>
          A full refund returns the full price to the buyer&apos;s card. The purchase is marked as
          refunded and the setup locks again. The seller and buyer get email and in-app alerts.
        </p>
        <p>
          A partial refund returns part of the price. The buyer keeps access to the setup. Both
          sides get an alert about the partial refund.
        </p>
        <p>
          Refunds go back to the card that paid. Your bank decides when the money shows on your
          account.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">5. Card disputes and chargebacks</h3>
        <p>
          If a buyer disputes a payment with their card issuer, Stripe marks the purchase as
          disputed and the setup locks while the dispute is open. The seller answers the dispute
          through Stripe.
        </p>
        <p>
          If the dispute is won, the purchase goes back to paid. If it is lost, the purchase is
          treated as refunded. Dispute fees and losses come out of the seller&apos;s Stripe
          balance.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">6. Fees on refunds</h3>
        <p>
          Stripe does not return its payment fee on a refunded sale. For a full refund the seller
          covers that fee.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">7. Your consumer rights</h3>
        <p>
          Nothing in this policy takes away rights you have under the consumer law where you
          live. If this policy conflicts with that law, the law wins.
        </p>
      </section>

      <p className="text-gray-500 text-xs">
        See also the{' '}
        <Link href="/legal/buyer-terms" className="text-[#E8284A] underline">
          Buyer Terms
        </Link>{' '}
        and the{' '}
        <Link href="/legal/seller-terms" className="text-[#E8284A] underline">
          Seller Terms
        </Link>
        .
      </p>
    </article>
  )
}
