import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getAuthedDriver } from '@/lib/supabase/server'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { getDiscordBotOverview } from '@/lib/pitboss/discord-bot-data'

export const dynamic = 'force-dynamic'

function fmtDate(value: unknown): string {
  if (typeof value !== 'string') return '—'
  const d = new Date(value)
  return Number.isFinite(d.getTime()) ? d.toLocaleString() : value
}

export default async function DiscordBotPage() {
  const driver = await getAuthedDriver()
  if (!driver) redirect('/login')
  if (!(await isPlatformAdmin(driver))) notFound()

  const overview = await getDiscordBotOverview()

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/pitboss/admin" className="text-sm text-white/40">
          ← Back to Admin
        </Link>
        <h1 className="mt-4 text-2xl font-black text-white">
          Discord <span className="text-rise-red">Bot</span>
        </h1>
        <p className="mt-1 text-xs uppercase tracking-widest text-white/30">
          Phase 5 · Bot live, roles sync, DMs firing
        </p>

        <div
          className={`mt-6 rounded-2xl border p-5 ${
            overview.ready
              ? 'border-green-500/40 bg-green-500/10'
              : 'border-yellow-500/40 bg-yellow-500/10'
          }`}
        >
          <p className={`text-sm font-bold ${overview.ready ? 'text-green-400' : 'text-yellow-300'}`}>
            {overview.ready
              ? 'All bot checks pass'
              : overview.checks.length
                ? 'Some bot checks need attention'
                : 'Bot status is not available'}
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {overview.checks.map((check) => (
              <div
                key={check.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2"
              >
                <div>
                  <p className="text-xs font-bold text-white">{check.label}</p>
                  <p className="text-xs text-white/50">{check.detail}</p>
                </div>
                <span
                  className={`text-xs font-bold ${check.ok ? 'text-green-400' : 'text-yellow-300'}`}
                >
                  {check.ok ? 'OK' : 'Needs work'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <h2 className="text-sm font-bold text-white">Recent DMs</h2>
          <p className="mt-1 text-xs text-white/40">
            Cert pass results and event attendance updates to league owners and commissioners.
          </p>
          {overview.recentDms.length === 0 ? (
            <p className="mt-3 text-xs text-white/40">No DM logged yet.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {overview.recentDms.map((dm: any) => (
                <div
                  key={dm.id}
                  className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">{dm.kind}</span>
                    <span className={dm.ok ? 'text-green-400' : 'text-rise-red'}>
                      {dm.ok ? 'Sent' : 'Failed'}
                    </span>
                  </div>
                  <p className="mt-1 text-white/40">
                    To {dm.recipient_discord_id} · {fmtDate(dm.created_at)}
                  </p>
                  {dm.error ? <p className="mt-1 text-rise-red/80">{dm.error}</p> : null}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <h2 className="text-sm font-bold text-white">Recent role sync runs</h2>
          {overview.recentRoleSyncRuns.length === 0 ? (
            <p className="mt-3 text-xs text-white/40">No role sync run recorded.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-2">
              {overview.recentRoleSyncRuns.map((run: any, i: number) => (
                <div
                  key={run.id ?? i}
                  className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">
                      {run.mode ?? 'run'} · {run.ok ? 'OK' : 'Failed'}
                    </span>
                    <span className="text-white/40">
                      {fmtDate(run.created_at ?? run.ran_at ?? run.started_at)}
                    </span>
                  </div>
                  {run.summary ? (
                    <p className="mt-1 text-white/50">{JSON.stringify(run.summary)}</p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-4 text-xs text-white/30">
          Bot checks use server-side configuration only. No secret values are shown.
        </p>
      </div>
    </main>
  )
}
