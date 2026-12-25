'use client'

// SportsBoss — Discord. The Discord bots Rise OS runs (Rise Dynasty for team
// sports, PitBoss for sim racing), the commands each one advertises, and which
// credential names are set. Values are never shown.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface CredentialState {
  name: string
  present: boolean
}

interface BotView {
  id: string
  label: string
  serves: string
  ready: boolean
  commands: { name: string; description: string }[]
  credentials: {
    token: CredentialState[]
    applicationId: CredentialState[]
    clientId: CredentialState[]
    clientSecret: CredentialState[]
  }
  register_path: string
}

export default function SportsBossDiscordPage() {
  const router = useRouter()
  const { status: authStatus } = useSession()
  const [bots, setBots] = useState<BotView[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (authStatus === 'unauthenticated') router.push('/login?next=/sportsboss/discord')
  }, [authStatus, router])

  useEffect(() => {
    if (authStatus !== 'authenticated') return
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch('/api/sportsboss/discord', { cache: 'no-store' })
      .then(async (r) => {
        const json = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(json?.error ?? 'Could not load the Discord bots')
        return json
      })
      .then((json) => {
        if (!cancelled) setBots(json?.bots ?? [])
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message ?? 'Could not load the Discord bots')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [authStatus])

  if (authStatus === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <Link href="/sportsboss" className="flex items-center gap-2 text-white/40 text-sm mb-6">
        ← SportsBoss
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">
          Disc<span className="text-rise-red">ord</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          Discord bots and commands
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rise-red/40 bg-rise-red/10 px-4 py-3">
          <p className="text-rise-red text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="mt-12 flex justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
        </div>
      )}

      {!loading && !error && bots.length === 0 && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <p className="text-4xl">💬</p>
          <p className="text-white font-bold">No Discord bots found</p>
        </div>
      )}

      {!loading &&
        bots.map((bot) => {
          const credentialNames = [
            ...bot.credentials.token,
            ...bot.credentials.applicationId,
            ...bot.credentials.clientId,
            ...bot.credentials.clientSecret,
          ]
          return (
            <div
              key={bot.id}
              className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-white font-bold text-base">{bot.label}</p>
                  <p className="text-white/40 text-xs mt-0.5">{bot.serves}</p>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full flex-shrink-0 ${
                    bot.ready
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-yellow-500/15 text-yellow-300'
                  }`}
                >
                  {bot.ready ? 'Ready' : 'Needs keys'}
                </span>
              </div>

              <p className="text-xs text-white/40 uppercase tracking-widest mt-4 mb-2">
                Commands ({bot.commands.length})
              </p>
              <div className="flex flex-col gap-2">
                {bot.commands.map((command) => (
                  <div
                    key={command.name}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                  >
                    <p className="text-white text-xs font-mono font-semibold">
                      /{command.name}
                    </p>
                    <p className="text-white/40 text-[11px] mt-0.5">
                      {command.description}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-white/40 uppercase tracking-widest mt-4 mb-2">
                Keys
              </p>
              <div className="flex flex-col gap-1">
                {credentialNames.map((cred) => (
                  <div
                    key={cred.name}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="text-white/40 font-mono truncate">{cred.name}</span>
                    <span
                      className={
                        cred.present ? 'text-emerald-300 flex-shrink-0' : 'text-white/25 flex-shrink-0'
                      }
                    >
                      {cred.present ? 'Set' : 'Missing'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-white/25 mt-2 break-all">
                Register commands: {bot.register_path}
              </p>
            </div>
          )
        })}
    </main>
  )
}
