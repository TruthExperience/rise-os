'use client'

// src/app/leagues/create/page.tsx — Create a new league.
// The signed-in user becomes the owner and commissioner of the new league.
// Every current game edition is listed, grouped by sport, and the chosen id
// decides the governance packet the league starts with.

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  gameTitleGroups,
  type GameTitle,
} from '@/lib/games/titles'
import { packetForFamily } from '@/lib/games/governance'
import { RiseLogo } from '@/components/ui/RiseLogo'

const GROUPS = gameTitleGroups()
const ALL_TITLES: GameTitle[] = GROUPS.flatMap((g) => g.titles)

export default function CreateLeaguePage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [titleId, setTitleId] = useState('')
  const [currency, setCurrency] = useState('')
  const [serverId, setServerId] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selected = ALL_TITLES.find((t) => t.id === titleId) ?? null
  const packetSize = selected ? packetForFamily(selected.family).length : 0
  const unitLabel = selected?.family === 'sim_racing' ? 'rounds' : 'games'
  const canSubmit = !submitting && name.trim().length >= 3 && !!selected

  function pickLogo(file: File | null) {
    setLogoFile(file)
    if (logoPreview) URL.revokeObjectURL(logoPreview)
    setLogoPreview(file ? URL.createObjectURL(file) : null)
  }

  async function submit() {
    if (!selected) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/leagues/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          sport: titleId,
          currency_code: currency,
          discord_server_id: serverId,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not create league')
        return
      }

      const leagueId: string = data.league.id

      // Optional logo upload now that the league (and our admin role) exists.
      if (logoFile) {
        try {
          const formData = new FormData()
          formData.append('file', logoFile)
          await fetch(`/api/leagues/${leagueId}`, {
            method: 'PUT',
            body: formData,
          })
        } catch {
          // The logo can be added later from the league page.
        }
      }

      router.push(`/league/${leagueId}`)
    } catch {
      setError('Network error — try again')
    } finally {
      setSubmitting(false)
    }
  }

  const inputCls =
    'w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-white placeholder-white/20 text-sm focus:outline-none focus:border-rise-red'
  const labelCls = 'text-xs text-white/40 uppercase tracking-widest mb-2 block'

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/league" className="flex items-center gap-2 text-white/40 text-sm">
          ← Leagues
        </Link>
        <Link href="/dashboard" aria-label="Rise OS dashboard" className="inline-flex">
          <RiseLogo size="sm" />
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">
          Create a <span className="text-rise-red">League</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          You become the owner &amp; commissioner
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className={labelCls} htmlFor="league-name">
            League name
          </label>
          <input
            id="league-name"
            type="text"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Dynasty Coaches League"
            className={inputCls}
          />
          <p className="mt-1.5 text-[11px] text-white/30">
            3–60 characters. You can change it later.
          </p>
        </div>

        <div>
          <label className={labelCls}>Game</label>
          <div className="flex flex-col gap-4">
            {GROUPS.map((group) => (
              <div key={group.family}>
                <p className="mb-2 text-[10px] uppercase tracking-widest text-white/30">
                  {group.emoji} {group.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {group.titles.map((title) => {
                    const active = title.id === titleId
                    return (
                      <button
                        key={title.id}
                        type="button"
                        onClick={() => setTitleId(title.id)}
                        className={`rounded-full px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                          active
                            ? 'bg-rise-red text-white'
                            : 'border border-white/10 bg-white/5 text-white/50'
                        }`}
                      >
                        {title.shortName}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          {selected ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-sm font-bold text-white">{selected.name}</p>
              <p className="mt-1 text-[11px] text-white/40">
                {selected.season.regularSeasonGames} {unitLabel}
                {selected.season.playoffTeams > 0
                  ? ` · ${selected.season.playoffTeams}-team playoff`
                  : ''}{' '}
                · {selected.roster.activeLimit} on roster
                {selected.roster.salaryCap ? ' · salary cap' : ''}
              </p>
              <p className="mt-1 text-[11px] text-white/30">
                Starts with {packetSize} governance documents
                {selected.roster.draftRounds
                  ? ` · ${selected.roster.draftRounds}-round draft`
                  : ''}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-[11px] text-white/30">
              Pick the game your league runs.
            </p>
          )}
        </div>

        <div>
          <label className={labelCls}>League logo (optional)</label>
          <div className="flex items-center gap-4">
            {logoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoPreview}
                alt="League logo preview"
                className="h-16 w-16 rounded-2xl border border-white/10 object-cover flex-shrink-0"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-2xl flex-shrink-0">
                🏆
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-white/70 active:scale-95">
                {logoFile ? 'Change image' : 'Choose image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(e) => pickLogo(e.target.files?.[0] ?? null)}
                />
              </label>
              {logoFile && (
                <button
                  type="button"
                  onClick={() => pickLogo(null)}
                  className="rounded-full border border-white/10 px-4 py-2 text-xs text-white/40"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className={labelCls} htmlFor="currency-code">
            Currency code (optional)
          </label>
          <input
            id="currency-code"
            type="text"
            value={currency}
            maxLength={3}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            placeholder="3 letters — defaults from your name"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls} htmlFor="discord-server">
            Discord server ID (optional)
          </label>
          <input
            id="discord-server"
            type="text"
            inputMode="numeric"
            value={serverId}
            onChange={(e) => setServerId(e.target.value)}
            placeholder="You can add this later in setup"
            className={inputCls}
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rise-red/40 bg-rise-red/10 px-4 py-3">
            <p className="text-xs text-rise-red">{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="w-full rounded-xl bg-rise-red py-3 text-sm font-bold text-white disabled:opacity-40"
        >
          {submitting ? 'Creating…' : 'Create League'}
        </button>
        <p className="text-xs text-white/30 text-center">
          Your league starts private in trial mode with its governance packet
          pre-created. As owner and commissioner you can set it up, invite
          members, then make it public.
        </p>
      </div>
    </main>
  )
}
