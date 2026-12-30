import Link from 'next/link'

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#1A1A1A] pb-24">
      <div className="mx-auto max-w-2xl px-4 pt-8 pb-4">
        <p className="text-gray-500 text-xs uppercase tracking-widest">Rise OS</p>
        <h1 className="text-white font-black text-2xl mt-1">Setup Marketplace</h1>
        <nav className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
          <Link
            href="/legal/seller-terms"
            className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-gray-300 hover:text-white"
          >
            Seller Terms
          </Link>
          <Link
            href="/legal/buyer-terms"
            className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-gray-300 hover:text-white"
          >
            Buyer Terms
          </Link>
          <Link
            href="/legal/refund-policy"
            className="rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-gray-300 hover:text-white"
          >
            Refund Policy
          </Link>
        </nav>
      </div>
      <main className="mx-auto max-w-2xl px-4">{children}</main>
    </div>
  )
}
