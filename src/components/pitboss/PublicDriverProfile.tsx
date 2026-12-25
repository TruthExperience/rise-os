'use client'

import { useState } from 'react'
import type { PublicDriverProfile } from '@/types/pitboss'

// Read-only driver profile shown after scanning a licence QR code. Mirrors
// the tabs on /pitboss/drivers/[id] in the public verify-page theme.

type TabKey = 'overview' | 'licences' | 'certs' | 'contract' | 'stats' | 'career' | 'penalties'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'licences', label: 'Licences' },
  { key: 'certs', label: 'Certs' },
  { key: 'contract', label: 'Contract' },
  { key: 'stats', label: 'Stats' },
  { key: 'career', label: 'Career' },
  { key: 'penalties', label: 'Penalties' },
]

const TIER_COLORS: Record<string, string> = {
  academy: '#2ECC71', apex: '#3498DB', apex_pro: '#9B59B6', elite: '#E8284A',
  T1: '#FFD700', T2: '#C0C0C0', T3: '#CD7F32', staff: '#95A5A6',
}

function tierColor(tier: string) {
  return TIER_COLORS[tier] ?? '#E8E020'
}

function statusClass(status: string) {
  switch (status) {
    case 'passed':
    case 'active':
      return 'text-[#30D158]'
    case 'failed':
    case 'suspended':
    case 'revoked':
      return 'text-[#FF3B30]'
    case 'in_progress':
    case 'pending':
      return 'text-[#FF9F0A]'
    default:
      return 'text-[#9090A0]'
  }
}

function statusDot(status: string) {
  switch (status) {
    case 'passed':
    case 'active':
      return 'bg-[#30D158]'
    case 'failed':
    case 'suspended':
    case 'revoked':
      return 'bg-[#FF3B30]'
    case 'in_progress':
    case 'pending':
      return 'bg-[#FF9F0A]'
    default:
      return 'bg-[#6B6B7A]'
  }
}

function fmtDate(iso: string | null) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function SectionHeader({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6B6B7A]">{title}</h3>
      {count !== undefined && (
        <span className="rounded-full bg-[#1A1A24] px-2 py-0.5 text-[10px] text-[#9090A0]">{count}</span>
      )}
    </div>
  )
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-[#2A2A35] bg-[#13131A] p-4 ${className}`}>
      {children}
    </div>
  )
}

export default function PublicDriverProfile({ profile }: { profile: PublicDriverProfile }) {
  const { driver, leagues, licences, certifications, contracts, results, career, penalties } = profile
  const [activeTab, setActiveTab] = useState<TabKey>('overview')

  const displayName = driver.display_name ?? driver.discord_username
  const primaryFranchise = contracts[0]?.franchise ?? null
  const bannerColor = primaryFranchise?.primary_color ?? '#E8E020'
  const leagueName = (id: string | null) =>
    id ? leagues.find((m) => m.league_id === id)?.league?.name ?? '' : ''

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <Card className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background: `linear-gradient(135deg, ${bannerColor}55 0%, transparent 60%)`,
          }}
        />
        <div className="relative flex items-center gap-4">
          {driver.discord_avatar ? (
            <img
              src={driver.discord_avatar}
              alt={displayName}
              className="h-16 w-16 rounded-xl object-cover"
              style={{ border: `2px solid ${bannerColor}` }}
            />
          ) : (
            <div
              className="flex h-16 w-16 items-center justify-center rounded-xl text-2xl font-bold text-[#F0F0F0]"
              style={{ background: bannerColor + '44', border: `2px solid ${bannerColor}` }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold text-[#F0F0F0]">{displayName}</h2>
            <p className="truncate text-sm text-[#9090A0]">@{driver.discord_username}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                style={{
                  background: tierColor(driver.tier) + '33',
                  color: tierColor(driver.tier),
                  border: `1px solid ${tierColor(driver.tier)}55`,
                }}
              >
                {String(driver.tier).toUpperCase()}
              </span>
              <span className={`text-xs capitalize ${statusClass(driver.super_licence_status)}`}>
                Super Licence: {String(driver.super_licence_status).replace('_', ' ')}
              </span>
              {driver.pp_total > 0 && (
                <span className="text-xs font-semibold text-[#FF9F0A]">{driver.pp_total} PP</span>
              )}
            </div>
            {primaryFranchise && (
              <div className="mt-2 flex items-center gap-2">
                {primaryFranchise.logo_url && (
                  <img src={primaryFranchise.logo_url} alt={primaryFranchise.name} className="h-4 w-4 object-contain" />
                )}
                <span className="text-xs text-[#9090A0]">{primaryFranchise.name}</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-[#2A2A35] pb-px">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-shrink-0 border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.key
                ? 'border-[#E8E020] text-[#F0F0F0]'
                : 'border-transparent text-[#6B6B7A] hover:text-[#9090A0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div>
            <SectionHeader title="Leagues" count={leagues.length} />
            {leagues.length === 0 ? (
              <p className="text-sm text-[#6B6B7A]">No league memberships.</p>
            ) : (
              <div className="space-y-2">
                {leagues.map((m) => (
                  <Card key={m.league_id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F0F0F0]">{m.league?.name ?? 'Unknown League'}</p>
                      <p className="text-xs capitalize text-[#6B6B7A]">
                        {String(m.role).replace(/_/g, ' ')} · Joined {fmtDate(m.joined_at)}
                      </p>
                    </div>
                    {m.certified && (
                      <span className="rounded-full bg-[#30D158]/10 px-2 py-0.5 text-[10px] font-semibold text-[#30D158]">
                        ✓ Certified
                      </span>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div>
            <SectionHeader title="Career at a Glance" />
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Races', value: results.races },
                { label: 'Wins', value: results.wins },
                { label: 'Podiums', value: results.podiums },
                { label: 'DNFs', value: results.dnfs },
                { label: 'Fastest Laps', value: results.fastest_laps },
                { label: 'Points', value: results.total_points },
              ].map((s) => (
                <Card key={s.label} className="p-3 text-center">
                  <p className="text-lg font-bold text-[#F0F0F0]">{s.value}</p>
                  <p className="text-[10px] text-[#6B6B7A]">{s.label}</p>
                </Card>
              ))}
            </div>
          </div>

          {driver.era_endorsements?.length > 0 && (
            <div>
              <SectionHeader title="Era Endorsements" />
              <div className="flex flex-wrap gap-2">
                {driver.era_endorsements.map((e) => (
                  <span
                    key={e}
                    className="rounded-full border border-[#E8E020]/30 bg-[#E8E020]/10 px-3 py-1 text-xs text-[#E8E020]"
                  >
                    {e}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* LICENCES */}
      {activeTab === 'licences' && (
        <div>
          <SectionHeader title="Licences" count={licences.length} />
          {licences.length === 0 ? (
            <p className="text-sm text-[#6B6B7A]">No licences issued.</p>
          ) : (
            <div className="space-y-2">
              {licences.map((lic) => (
                <Card key={lic.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F0F0F0]">{lic.title}</p>
                      <p className="mt-0.5 font-mono text-xs text-[#9090A0]">{lic.licence_number}</p>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${statusDot(lic.status)}`} />
                      <span className={`text-xs capitalize ${statusClass(lic.status)}`}>{lic.status}</span>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded bg-[#1A1A24] px-2 py-0.5 text-[10px] text-[#9090A0]">{lic.role_code}</span>
                    {lic.tier && (
                      <span className="rounded bg-[#1A1A24] px-2 py-0.5 text-[10px] text-[#9090A0]">{lic.tier}</span>
                    )}
                    {leagueName(lic.league_id) && (
                      <span className="rounded bg-[#1A1A24] px-2 py-0.5 text-[10px] text-[#9090A0]">
                        {leagueName(lic.league_id)}
                      </span>
                    )}
                    <span className="text-[10px] text-[#6B6B7A]">Issued {fmtDate(lic.issued_at)}</span>
                  </div>
                  {lic.era_endorsements && lic.era_endorsements.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {lic.era_endorsements.map((e) => (
                        <span key={e} className="rounded bg-[#E8E020]/10 px-1.5 py-0.5 text-[10px] text-[#E8E020]">
                          {e}
                        </span>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CERTIFICATIONS */}
      {activeTab === 'certs' && (
        <div>
          <SectionHeader title="Certifications" count={certifications.length} />
          {certifications.length === 0 ? (
            <p className="text-sm text-[#6B6B7A]">No certification history.</p>
          ) : (
            <div className="space-y-2">
              {certifications.map((cert) => (
                <Card key={cert.id}>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#F0F0F0]">
                        {cert.role_code ?? 'Role'} Certification
                      </p>
                      <p className="text-xs text-[#6B6B7A]">
                        Attempt #{cert.attempt_number ?? 1} · {fmtDate(cert.completed_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-bold uppercase ${statusClass(cert.status)}`}>{cert.status}</p>
                      {cert.score !== null && (
                        <p className="text-[10px] text-[#6B6B7A]">{cert.score}% / {cert.pass_mark ?? '—'}%</p>
                      )}
                    </div>
                  </div>
                  {cert.locked_until && new Date(cert.locked_until) > new Date() && (
                    <p className="mt-2 text-xs text-[#FF9F0A]">Locked until {fmtDate(cert.locked_until)}</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONTRACT */}
      {activeTab === 'contract' && (
        <div>
          <SectionHeader title="Active Contracts" count={contracts.length} />
          {contracts.length === 0 ? (
            <p className="text-sm text-[#6B6B7A]">No active contracts.</p>
          ) : (
            <div className="space-y-3">
              {contracts.map((c) => {
                const color = c.franchise?.primary_color ?? '#E8E020'
                return (
                  <div
                    key={c.id}
                    className="overflow-hidden rounded-xl border"
                    style={{ borderColor: color + '44' }}
                  >
                    <div
                      className="flex items-center gap-3 px-4 py-3"
                      style={{ background: `linear-gradient(90deg, ${color}33, transparent)` }}
                    >
                      {c.franchise?.logo_url && (
                        <img src={c.franchise.logo_url} alt={c.franchise.name} className="h-8 w-8 object-contain" />
                      )}
                      <div>
                        <p className="text-sm font-bold text-[#F0F0F0]">{c.franchise?.name ?? 'Unknown Team'}</p>
                        <p className="text-xs text-[#9090A0]">{c.contract_class ?? '—'} Contract</p>
                      </div>
                    </div>
                    <div className="space-y-2 bg-[#13131A] px-4 py-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#6B6B7A]">Duration</span>
                        <span className="text-[#F0F0F0]">
                          {c.season_start ?? '—'} → {c.season_end ?? '—'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[#6B6B7A]">Salary</span>
                        <span className="italic text-[#6B6B7A]">Confidential</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* STATS */}
      {activeTab === 'stats' && (
        <div className="space-y-5">
          <div>
            <SectionHeader title="Race Statistics" />
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Races', value: results.races, color: 'text-[#F0F0F0]' },
                { label: 'Wins', value: results.wins, color: 'text-[#E8E020]' },
                { label: 'Podiums', value: results.podiums, color: 'text-[#FF9F0A]' },
                { label: 'DNFs', value: results.dnfs, color: 'text-[#FF3B30]' },
                { label: 'Fastest Laps', value: results.fastest_laps, color: 'text-[#BF5AF2]' },
                { label: 'Total Points', value: results.total_points, color: 'text-[#30D158]' },
              ].map((s) => (
                <Card key={s.label}>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="mt-1 text-xs text-[#6B6B7A]">{s.label}</p>
                </Card>
              ))}
            </div>
          </div>

          {results.recent.length > 0 && (
            <div>
              <SectionHeader title="Recent Results" />
              <div className="space-y-2">
                {results.recent.map((r, i) => (
                  <Card key={i} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm text-[#F0F0F0]">{r.track ?? `Round ${r.round ?? '—'}`}</p>
                      <p className="text-xs text-[#6B6B7A]">Season {r.season ?? '—'}</p>
                    </div>
                    <div className="text-right">
                      {r.dnf ? (
                        <span className="text-sm font-bold text-[#FF3B30]">DNF</span>
                      ) : (
                        <span className="text-sm font-bold text-[#F0F0F0]">
                          {r.finish_position != null ? `P${r.finish_position}` : '—'}
                        </span>
                      )}
                      {r.fastest_lap && <p className="text-[10px] text-[#BF5AF2]">Fastest Lap</p>}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* CAREER */}
      {activeTab === 'career' && (
        <div className="space-y-5">
          <div>
            <SectionHeader title="Career Results" />
            {!career.has_results ? (
              <Card>
                <p className="text-sm text-[#6B6B7A]">No race results recorded yet.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Starts', value: career.starts },
                  { label: 'Wins', value: career.wins },
                  { label: 'Top 3', value: career.top3 },
                  { label: 'Top 5', value: career.top5 },
                  { label: 'Top 10', value: career.top10 },
                  { label: 'Poles', value: career.poles },
                  { label: 'Fastest Laps', value: career.fastestLaps },
                  { label: 'DNFs', value: career.dnfs },
                  { label: 'Points', value: career.points },
                ].map((s) => (
                  <Card key={s.label} className="p-3 text-center">
                    <p className="text-lg font-bold text-[#F0F0F0]">{s.value}</p>
                    <p className="text-[10px] text-[#6B6B7A]">{s.label}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <div>
            <SectionHeader title="Teams Driven For" count={career.teams.length} />
            {career.teams.length === 0 ? (
              <p className="text-sm text-[#6B6B7A]">No team history yet.</p>
            ) : (
              <div className="space-y-2">
                {career.teams.map((t) => (
                  <Card key={t.franchise_id} className="flex items-center gap-3 py-3">
                    {t.logo_url && (
                      <img src={t.logo_url} alt={t.name} className="h-8 w-8 flex-shrink-0 object-contain" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#F0F0F0]">{t.name}</p>
                      {t.source === 'contract' && (
                        <p className="text-xs text-[#6B6B7A]">From contract history</p>
                      )}
                    </div>
                    {t.abbreviation && (
                      <span
                        className="flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          background: (t.primary_color ?? '#E8E020') + '33',
                          color: t.primary_color ?? '#E8E020',
                        }}
                      >
                        {t.abbreviation}
                      </span>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PENALTIES */}
      {activeTab === 'penalties' && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <SectionHeader title="Penalty Points" />
            <span className={`text-lg font-bold ${driver.pp_total > 0 ? 'text-[#FF9F0A]' : 'text-[#30D158]'}`}>
              {driver.pp_total} PP Total
            </span>
          </div>
          {penalties.length === 0 ? (
            <p className="text-sm text-[#6B6B7A]">No penalty history. Clean record ✓</p>
          ) : (
            <div className="space-y-2">
              {penalties.map((p) => (
                <Card key={p.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="flex-1 text-sm text-[#F0F0F0]">{p.reason ?? 'Penalty'}</p>
                    <span className="flex-shrink-0 text-sm font-bold text-[#FF9F0A]">+{p.points} PP</span>
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <p className="text-xs text-[#6B6B7A]">{fmtDate(p.issued_at)}</p>
                    {p.expires_at && (
                      <p className="text-xs text-[#6B6B7A]">Expires {fmtDate(p.expires_at)}</p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
