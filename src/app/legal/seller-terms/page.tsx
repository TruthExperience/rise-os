import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Setup Marketplace Seller Terms · Rise OS',
}

export default function SellerTermsPage() {
  return (
    <article className="space-y-5 text-sm text-gray-300 leading-relaxed">
      <header>
        <h2 className="text-white font-black text-xl">Seller Terms</h2>
        <p className="text-gray-500 text-xs mt-1">Last updated: 30 December 2026</p>
      </header>

      <p>
        These terms apply when you sell a car setup on the Rise OS Setup Marketplace. By listing a
        setup, you agree to these terms.
      </p>

      <section className="space-y-2">
        <h3 className="text-white font-bold">1. Your listing</h3>
        <p>
          You must own the setup you sell, or have the right to sell it. Listings must be accurate
          and must match the car class, track and session type you choose.
        </p>
        <p>
          Do not list content that is copied from another seller, hateful, illegal, or that breaks
          the rules of the game or the platform it runs on. Rise OS may remove any listing at any
          time, with or without a reason.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">2. Payouts through Stripe</h3>
        <p>
          Payments and payouts run through Stripe. You must create a Stripe seller account and
          finish Stripe&apos;s payout checks before buyers can pay you.
        </p>
        <p>
          You must be old enough to enter a contract where you live. You are responsible for the
          taxes on your sales and for keeping your Stripe account details correct.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">3. Fees</h3>
        <p>
          Rise OS keeps a platform fee on each paid sale. The current rate is shown on the sell
          page before you list a setup. The fee is taken when the buyer pays.
        </p>
        <p>
          Stripe takes its payment fee from your share. Rise OS does not pay Stripe&apos;s payment
          fee.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">4. Refunds, disputes and losses</h3>
        <p>
          Each sale is a direct charge on your Stripe account. You are the seller to the buyer.
          Refunds, chargebacks, payment disputes and card network losses come out of your Stripe
          balance, not out of Rise OS.
        </p>
        <p>
          If your Stripe balance is too low to cover a refund, dispute or fee, Stripe may charge
          your bank account or hold your balance. Read the{' '}
          <Link href="/legal/refund-policy" className="text-[#E8284A] underline">
            Refund Policy
          </Link>{' '}
          for the full rules.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">5. Buyer access</h3>
        <p>
          When a buyer pays, the setup unlocks to that buyer. You may not remove a paid listing to
          take back access, unless a refund or dispute has been resolved.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">6. Suspension</h3>
        <p>
          Rise OS may pause your listings or stop your access to the marketplace if you break
          these terms, if Stripe disables your account, or if buyers report problems that are not
          fixed. Refunds and disputes that are open at that time still apply.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">7. No promise of results</h3>
        <p>
          Setups are driving advice for a sim racing game. Rise OS does not promise that a setup
          will work in every car, on every track or with every game version, and does not promise
          that a buyer will win or set a faster lap time.
        </p>
      </section>

      <section className="space-y-2">
        <h3 className="text-white font-bold">8. Changes</h3>
        <p>
          Rise OS may update these terms. The date at the top shows when they last changed.
          Changes apply to sales made after the update.
        </p>
      </section>

      <p className="text-gray-500 text-xs">
        See also the{' '}
        <Link href="/legal/buyer-terms" className="text-[#E8284A] underline">
          Buyer Terms
        </Link>
        .
      </p>
    </article>
  )
}
