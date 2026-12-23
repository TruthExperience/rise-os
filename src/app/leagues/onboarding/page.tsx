'use client'

// Phase 3 league onboarding wizard: league profile -> Discord -> rulebook ->
// exam -> go live. Reads the setup checklist and uses the existing rulebook
// upload and setup PATCH routes.
import { Suspense, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { deriveOnboardingSteps, type OnboardingStepState } from '@/lib/league-system'

interface SetupData {
  league: { id: string; name: string; slug: string; pitboss_status: string; is_public: boolean }
  checks: Array<{ id: string; group: string; status: 'done' | 'partial' | 'todo'; detail: string }>
}

interface LeagueOption {
  league_id: string
  name: string
}

const STATUS_STYLE: Record<string, string> = {
  done: 'bg-green-500/20 text-green-300',
  partial: 'bg-yellow-500/20 text-yellow-300',
  todo: 'bg-white/10 text-white/40',
}

const STATUS_LABEL: Record<string, string> = {
  done: 'Done',
  partial: 'In progress',
  todo: 'To do',
}

function OnboardingInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status } = useSession()
  const [leagues, setLeagues] = useState<LeagueOption[]>([])
  const [leagueId, setLeagueId] = useState('')
  const [data, setData] = useState<SetupData | null>(null)
  const [steps, setSteps] = useState<OnboardingStepState[]>([])
  const [percent, setPercent] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [roleCode, setRoleCode] = useState('DRV')
  const [version, setVersion] = useState('1.0')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState<string | null>(null)
  const [goingLive, setGoingLive] = useState(false)
  const [liveMsg, setLiveMsg] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/pitboss/me/leagues', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { leagues: [] }))
      .then((d) => {
        const list: LeagueOption[] = d?.leagues ?? []
        setLeagues(list)
        const param = searchParams.get('league_id')
        if (param && list.some((l) => l.league_id === param)) setLeagueId(param)
        else if (list.length > 0) setLeagueId(list[0].league_id)
      })
      .catch(() => setError('Could not load your leagues'))
  }, [status, searchParams])

  const load = useCallback(async () => {
    if (!leagueId) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/pitboss/admin/setup?league_id=${leagueId}`, {
        cache: 'no-store',
      })
      const json = await res.json()
      if (!res.ok) {
        setData(null)
        setError(json?.error ?? 'Could not load league setup')
        return
      }
      setData(json)
      const derived = deriveOnboardingSteps(json.checks ?? [])
      setSteps(derived.steps)
      setPercent(derived.percent)
    } catch {
      setError('Network error — try again')
    } finally {
      setLoading(false)
    }
  }, [leagueId])

  useEffect(() => {
    setUploadMsg(null)
    setLiveMsg(null)
    load()
  }, [load])

  async function uploadRulebook() {
    if (!file || !leagueId || !roleCode.trim()) return
    setUploading(true)
    setUploadMsg(null)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('league_id', leagueId)
      form.append('role_code', roleCode.trim().toUpperCase())
      form.append('version', version.trim() || '1.0')
      const res = await fetch('/api/pitboss/admin/rulebook/upload', {
        method: 'POST',
        body: form,
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setUploadMsg(json?.error ?? 'Upload failed')
        return
      }
      setUploadMsg(
        `Rulebook uploaded. ${json.questions_generated ?? 0} exam questions generated for ${roleCode.toUpperCase()}.`
      )
      setFile(null)
      await load()
    } catch {
      setUploadMsg('Network error — try again')
    } finally {
      setUploading(false)
    }
  }

  async function goLive() {
    if (!leagueId) return
    setGoingLive(true)
    setLiveMsg(null)
    try {
      const res = await fetch('/api/pitboss/admin/setup', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          league_id: leagueId,
          pitboss_status: 'active',
          is_public: true,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setLiveMsg(json?.error ?? 'Could not go live')
        return
      }
      setLiveMsg('League is now active and public.')
      await load()
    } catch {
      setLiveMsg('Network error — try again')
    } finally {
      setGoingLive(false)
    }
  }

  function resolveHref(href: string) {
    return href
      .replace('{leagueId}', leagueId)
      .replace('{slug}', data?.league.slug ?? '')
  }

  if (status === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-rise-red border-t-transparent" />
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/pitboss/admin" className="text-sm text-white/40">
          ← PitBoss admin
        </Link>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-white">
              League <span className="text-rise-red">Onboarding</span>
            </h1>
            <p className="mt-1 text-xs uppercase tracking-widest text-white/30">
              Rulebook to live exam in minutes
            </p>
          </div>
          {data && (
            <Link
              href={`/pitboss/admin/setup?league_id=${leagueId}`}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/60"
            >
              Full setup
            </Link>
          )}
        </div>

        {leagues.length > 0 ? (
          <div className="mt-6">
            <label className="mb-2 block text-xs uppercase tracking-widest text-white/40">
              League
            </label>
            <select
              value={leagueId}
              onChange={(e) => setLeagueId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-rise-red focus:outline-none"
            >
              {leagues.map((l) => (
                <option key={l.league_id} value={l.league_id} className="bg-[#1A1A1A]">
                  {l.name}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="mt-6 text-sm text-white/50">
            You are not a league admin for any league yet.{' '}
            <Link href="/leagues/create" className="text-rise-red underline">
              Create a league
            </Link>
            .
          </p>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rise-red/40 bg-rise-red/10 px-4 py-3 text-xs text-rise-red">
            {error}
          </div>
        )}

        {loading && !data && (
          <p className="mt-6 text-sm text-white/40">Loading steps…</p>
        )}

        {data && (
          <>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-white">{data.league.name}</p>
                <span className="font-mono text-xs text-white/40">{percent}%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-rise-red transition-all"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            <ol className="mt-4 flex flex-col gap-2">
              {steps.map((step, index) => (
                <li
                  key={step.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-white/10 font-mono text-xs text-white/50">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-white">{step.title}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            STATUS_STYLE[step.status]
                          }`}
                        >
                          {STATUS_LABEL[step.status]}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/40">{step.description}</p>
                      <p className="mt-1 font-mono text-[11px] text-white/30">{step.detail}</p>
                      {step.href && (
                        <Link
                          href={resolveHref(step.href)}
                          className="mt-2 inline-block text-xs text-rise-red underline"
                        >
                          Open this step
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-sm font-bold text-white">Upload rulebook</h2>
              <p className="mt-1 text-xs text-white/40">
                Upload a text-based PDF. Rise OS extracts the text and generates
                exam questions for the role.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value.toUpperCase())}
                  placeholder="Role code (e.g. DRV)"
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                />
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="Version (e.g. 1.0)"
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/20 focus:border-rise-red focus:outline-none"
                />
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/5 px-3 py-2 text-xs text-white/50">
                  {file ? file.name : 'Choose PDF'}
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              {uploadMsg && (
                <p className="mt-3 text-xs text-white/70">{uploadMsg}</p>
              )}
              <button
                type="button"
                onClick={uploadRulebook}
                disabled={uploading || !file || !roleCode.trim() || !leagueId}
                className="mt-4 w-full rounded-xl bg-rise-red py-3 text-sm font-bold text-white disabled:opacity-40"
              >
                {uploading ? 'Uploading and generating…' : 'Upload rulebook and build exam'}
              </button>
            </section>

            <section className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-5">
              <h2 className="text-sm font-bold text-white">Go live</h2>
              <p className="mt-1 text-xs text-white/40">
                Sets the league to Active and Public so it appears in the league
                registry. Check the steps above first.
              </p>
              {liveMsg && <p className="mt-2 text-xs text-white/70">{liveMsg}</p>}
              <button
                type="button"
                onClick={goLive}
                disabled={goingLive || !leagueId}
                className="mt-4 w-full rounded-xl border border-green-500/40 bg-green-500/10 py-3 text-sm font-bold text-green-300 disabled:opacity-40"
              >
                {goingLive ? 'Saving…' : 'Set league active and public'}
              </button>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default function LeagueOnboardingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-rise-black">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-rise-red border-t-transparent" />
        </main>
      }
    >
      <OnboardingInner />
    </Suspense>
  )
}
