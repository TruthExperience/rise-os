'use client'

// Phase 3 league system dashboard. Platform owner only.
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { LEAGUE_TIERS, LEAGUE_TIER_LABELS } from '@/lib/league-system'

interface Check {
  id: string
  label: string
  ok: boolean
  detail: string
}

interface LeagueRow {
  id: string
  name: string
  slug: string
  sport: string | null
  is_public: boolean
  pitboss_status: string
  isolated: boolean
  tier: string
  verified: boolean
  applications_open: boolean
  org_id: string | null
  member_count: number
}

interface ApplicationRow {
  id: string
  league_id: string
  league_name: string | null
  user_id: string
  display_name: string | null
  discord_username: string | null
  message: string | null
  status: string
  created_at: string
}

interface OrgRow {
  id: string
  name: string
  slug: string
  owner_user_id: string
  tier: string
  league_count: number
}

interface Overview {
  leagues: LeagueRow[]
  organizations: OrgRow[]
  applications: ApplicationRow[]
  checks: Check[]
  serverTime: string
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-md border border-[#262B33] bg-[#12161B] px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">{label}</div>
      <div className={`font-mono text-sm ${tone ?? 'text-[#E7EAEE]'}`}>{value}</div>
    </div>
  )
}

export default function LeagueSystemDashboard() {
  const [data, setData] = useState<Overview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [orgName, setOrgName] = useState('')
  const [linkOrgId, setLinkOrgId] = useState('')
  const [linkLeague, setLinkLeague] = useState('')

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/pitboss/admin/leagues', { cache: 'no-store' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? `Request failed (${res.status})`)
      } else {
        setError(null)
        setData(json)
        setLinkOrgId((current) => current || json.organizations?.[0]?.id || '')
        setLinkLeague((current) => current || json.leagues?.[0]?.id || '')
      }
    } catch {
      setError('Network error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function patchLeague(leagueId: string, body: Record<string, unknown>, key: string) {
    setBusy(key)
    setError(null)
    setNotice(null)
    try {
      const res = await fetch('/api/pitboss/admin/leagues', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ league_id: leagueId, ...body }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? `Request failed (${res.status})`)
      } else {
        setNotice(`Updated ${json.league?.name ?? 'league'}.`)
        await load()
      }
    } catch {
      setError('Network error')
    } finally {
      setBusy(null)
    }
  }

  async function review(id: string, action: 'approve' | 'deny') {
    setBusy(`${action}:${id}`)
    setError(null)
    setNotice(null)
    try {
      const res = await fetch(`/api/leagues/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? `Request failed (${res.status})`)
      } else {
        setNotice(`Application ${action === 'approve' ? 'approved' : 'denied'}.`)
        await load()
      }
    } catch {
      setError('Network error')
    } finally {
      setBusy(null)
    }
  }

  async function createOrg() {
    if (!orgName.trim()) return
    setBusy('create-org')
    setError(null)
    setNotice(null)
    try {
      const res = await fetch('/api/leagues/orgs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: orgName }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? `Request failed (${res.status})`)
      } else {
        setOrgName('')
        setNotice(`Created organization ${json.organization?.name}.`)
        await load()
      }
    } catch {
      setError('Network error')
    } finally {
      setBusy(null)
    }
  }

  async function linkOrgToLeague() {
    if (!linkOrgId || !linkLeague) return
    setBusy('link-org')
    setError(null)
    setNotice(null)
    try {
      const res = await fetch('/api/leagues/orgs/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ org_id: linkOrgId, league_id: linkLeague }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json?.error ?? `Request failed (${res.status})`)
      } else {
        setNotice('League linked to organization.')
        await load()
      }
    } catch {
      setError('Network error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
            League System
          </h1>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            Phase 3 — Multi-league, onboarding wizard, application flow. QA gate: TRL + WSC
            created, sovereign.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/leagues"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] hover:bg-[#14181D]"
          >
            Registry
          </Link>
          <Link
            href="/pitboss/admin/qa"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] hover:bg-[#14181D]"
          >
            QA sign-off
          </Link>
          <Link
            href="/pitboss/admin"
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] hover:bg-[#14181D]"
          >
            PitBoss admin
          </Link>
          <button
            type="button"
            onClick={() => {
              setLoading(true)
              load()
            }}
            className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] hover:bg-[#14181D]"
          >
            {loading ? 'Loading…' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-[#5B1E2A] bg-[#1B1014] px-4 py-3 font-mono text-xs text-[#F2A0AE]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-md border border-[#1E4D2B] bg-[#0F1B12] px-4 py-3 font-mono text-xs text-[#86EFAC]">
          {notice}
        </div>
      )}

      {loading && !data ? (
        <p className="font-mono text-sm text-[#5B6572]">Loading league system status…</p>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric label="Leagues" value={String(data.leagues.length)} />
            <Metric
              label="Public active"
              value={String(
                data.leagues.filter((l) => l.is_public && l.pitboss_status !== 'inactive').length
              )}
            />
            <Metric
              label="Verified"
              value={String(data.leagues.filter((l) => l.verified).length)}
              tone="text-[#22C55E]"
            />
            <Metric
              label="Pending applications"
              value={String(data.applications.length)}
              tone={data.applications.length > 0 ? 'text-[#F2D48A]' : undefined}
            />
          </div>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">
              Phase 3 checks
            </h2>
            <ul className="mt-3 divide-y divide-[#1C2128]">
              {data.checks.map((check) => (
                <li key={check.id} className="flex items-start gap-3 py-2">
                  <span
                    className={`mt-0.5 shrink-0 rounded-sm px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                      check.ok ? 'bg-[#22C55E] text-black' : 'bg-[#F2C94C] text-black'
                    }`}
                  >
                    {check.ok ? 'Pass' : 'Open'}
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-xs text-[#E7EAEE]">{check.label}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#5B6572]">
                      {check.detail}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">Leagues</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-[#262B33] text-[10px] uppercase tracking-wider text-[#5B6572]">
                    <th className="px-2 py-1.5">League</th>
                    <th className="px-2 py-1.5">Status</th>
                    <th className="px-2 py-1.5">Members</th>
                    <th className="px-2 py-1.5">Tier</th>
                    <th className="px-2 py-1.5">Verified</th>
                    <th className="px-2 py-1.5">Applications</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C2128] text-[#C7CED6]">
                  {data.leagues.map((league) => (
                    <tr key={league.id}>
                      <td className="px-2 py-2">
                        <div className="text-[#E7EAEE]">{league.name}</div>
                        <div className="text-[10px] text-[#5B6572]">
                          {league.slug} · {league.isolated ? 'isolated' : 'NOT isolated'}
                        </div>
                      </td>
                      <td className="px-2 py-2 uppercase">{league.pitboss_status}</td>
                      <td className="px-2 py-2">{league.member_count}</td>
                      <td className="px-2 py-2">
                        <select
                          value={league.tier}
                          disabled={busy !== null}
                          onChange={(e) =>
                            patchLeague(league.id, { tier: e.target.value }, `tier:${league.id}`)
                          }
                          className="rounded border border-[#262B33] bg-[#0B0E12] px-2 py-1 font-mono text-[11px] text-[#E7EAEE]"
                        >
                          {LEAGUE_TIERS.map((t) => (
                            <option key={t} value={t}>
                              {LEAGUE_TIER_LABELS[t]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() =>
                            patchLeague(
                              league.id,
                              { verified: !league.verified },
                              `verified:${league.id}`
                            )
                          }
                          className={`rounded px-2 py-1 text-[10px] uppercase ${
                            league.verified
                              ? 'bg-[#22C55E] text-black'
                              : 'border border-[#262B33] text-[#5B6572]'
                          }`}
                        >
                          {league.verified ? 'Verified' : 'Not verified'}
                        </button>
                      </td>
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() =>
                            patchLeague(
                              league.id,
                              { applications_open: !league.applications_open },
                              `apps:${league.id}`
                            )
                          }
                          className={`rounded px-2 py-1 text-[10px] uppercase ${
                            league.applications_open
                              ? 'bg-[#22C55E] text-black'
                              : 'border border-[#262B33] text-[#5B6572]'
                          }`}
                        >
                          {league.applications_open ? 'Open' : 'Closed'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">
              Pending applications
            </h2>
            {data.applications.length === 0 ? (
              <p className="mt-2 font-mono text-xs text-[#5B6572]">No pending applications.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {data.applications.map((app) => (
                  <li
                    key={app.id}
                    className="rounded-md border border-[#262B33] bg-[#0B0E12] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono text-xs text-[#E7EAEE]">
                        {app.display_name || app.discord_username || app.user_id}
                        <span className="text-[#5B6572]"> → {app.league_name ?? app.league_id}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => review(app.id, 'approve')}
                          className="rounded bg-[#22C55E] px-3 py-1 font-mono text-[10px] uppercase text-black disabled:opacity-40"
                        >
                          {busy === `approve:${app.id}` ? 'Approving…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          disabled={busy !== null}
                          onClick={() => review(app.id, 'deny')}
                          className="rounded bg-[#E8284A] px-3 py-1 font-mono text-[10px] uppercase text-white disabled:opacity-40"
                        >
                          {busy === `deny:${app.id}` ? 'Denying…' : 'Deny'}
                        </button>
                      </div>
                    </div>
                    {app.message && (
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#9AA4B2]">
                        {app.message}
                      </p>
                    )}
                    <p className="mt-1 font-mono text-[10px] text-[#5B6572]">
                      {new Date(app.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-md border border-[#262B33] bg-[#12161B] p-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#C7CED6]">
              Esports organizations
            </h2>
            {data.organizations.length === 0 ? (
              <p className="mt-2 font-mono text-xs text-[#5B6572]">No organizations yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#1C2128]">
                {data.organizations.map((org) => (
                  <li key={org.id} className="flex items-center justify-between py-2 font-mono text-[11px]">
                    <span className="text-[#E7EAEE]">{org.name}</span>
                    <span className="text-[#5B6572]">
                      {org.league_count} league{org.league_count === 1 ? '' : 's'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="New organization name"
                className="min-w-[200px] flex-1 rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE] placeholder:text-[#5B6572] focus:border-[#E8284A] focus:outline-none"
              />
              <button
                type="button"
                disabled={busy !== null || !orgName.trim()}
                onClick={createOrg}
                className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] hover:bg-[#14181D] disabled:opacity-40"
              >
                {busy === 'create-org' ? 'Creating…' : 'Create'}
              </button>
            </div>
            {data.organizations.length > 0 && data.leagues.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <select
                  value={linkOrgId}
                  onChange={(e) => setLinkOrgId(e.target.value)}
                  className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE]"
                >
                  {data.organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
                <select
                  value={linkLeague}
                  onChange={(e) => setLinkLeague(e.target.value)}
                  className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE]"
                >
                  {data.leagues.map((league) => (
                    <option key={league.id} value={league.id}>
                      {league.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={linkOrgToLeague}
                  className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] hover:bg-[#14181D] disabled:opacity-40"
                >
                  {busy === 'link-org' ? 'Linking…' : 'Link league'}
                </button>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
