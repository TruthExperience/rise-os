import Link from 'next/link'
import { getRegistryLeagues } from '@/lib/pitboss/league-system-data'
import LeagueRegistry from '@/components/leagues/LeagueRegistry'
import { RiseLogo } from '@/components/ui/RiseLogo'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Rise OS — League Registry',
  description: 'Verified public leagues running on Rise OS and PitBoss.',
}

export default async function LeagueRegistryPage() {
  let leagues: Awaited<ReturnType<typeof getRegistryLeagues>> = []
  try {
    leagues = await getRegistryLeagues()
  } catch (err) {
    console.error('[leagues] registry load failed:', err)
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link href="/" aria-label="Rise OS home" className="inline-flex">
              <RiseLogo size="sm" />
            </Link>
            <h1 className="mt-3 text-2xl font-black text-white">
              League <span className="text-rise-red">Registry</span>
            </h1>
            <p className="mt-1 text-xs uppercase tracking-widest text-white/30">
              Public leagues on Rise OS
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/leagues/create"
              className="rounded-xl bg-rise-red px-4 py-2 text-xs font-semibold text-white"
            >
              Create League
            </Link>
            <Link
              href="/directory"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/50 hover:text-white"
            >
              Directory
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/50 hover:text-white"
            >
              Sign in
            </Link>
          </div>
        </div>

        <p className="mt-6 max-w-2xl text-sm text-white/60">
          Leagues with a verified badge have been checked by Rise OS. Apply to a
          league and its commissioner will approve or decline your request.
        </p>

        <div className="mt-8">
          <LeagueRegistry leagues={leagues} />
        </div>
      </div>
    </main>
  )
}
