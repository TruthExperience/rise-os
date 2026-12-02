'use client'

// src/app/leagues/create/page.tsx — Create a new league (you become commissioner)
//
// The picker lists every edition Rise OS governs (CFB 25/26/27, Madden
// 25/26/27, NBA 2K, MLB The Show, NHL, EA FC, F1), grouped by sport. The
// chosen id is written to rise_os.leagues.sport and decides the governance
// packet the new league starts with.

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  gameTitleGroups,
  latestGameTitle,
  type GameTitle,
} from '@/lib/games/titles'
import { packetForFamily } from '@/lib/games/governance'

// Racing first — it is where most existing leagues live — then team sports.
const GROUPS = [
  ...gameTitleGroups().filter((g) => g.family === 'sim_racing'),
  ...gameTitleGroups().filter((g) => g.family !== 'sim_racing'),
]

const ALL_TITLES: GameTitle[] = GROUPS.flatMap((g) => g.titles)

const DEFAULT_TITLE_ID =
  latestGameTitle('sim_racing')?.id ?? ALL_TITLES[0]?.id ?? 'sim_racing'

export default function CreateLeaguePage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [titleId, setTitleId] = useState(DEFAULT_TITLE_ID)
  const [currency, setCurrency] = useState('')
  const [serverId, setServerId] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selected = ALL_TITLES.find((t) => t.id === titleId) ?? null
  const packetSize = selected ? packetForFamily(selected.family).length : 0
  const unitLabel = selected?.family === 'sim_racing' ? 'rounds' : 'games'

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/leagues/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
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
      router.push(data.next)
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
    <main className="min-h-screen bg-rise-black px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-white/40 text-sm mb-6">
        ← Back
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-black text-white">
          Create a <span className="text-rise-red">League</span>
        </h1>
        <p className="text-xs text-white/30 uppercase tracking-widest mt-1">
          You&rsquo;ll be the commissioner
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className={labelCls}>League name</label>
          <input
            type="text"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Truth Racing League"
            className={inputCls}
          />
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

          {selected && (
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
          )}
        </div>

        <div>
          <label className={labelCls}>Currency code (optional)</label>
          <input
            type="text"
            value={currency}
            maxLength={3}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            placeholder="3 letters — defaults from your name"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Discord server ID (optional)</label>
          <input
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
          onClick={submit}
          disabled={submitting || name.trim().length < 3}
          className="w-full rounded-xl bg-rise-red py-3 text-sm font-bold text-white disabled:opacity-40"
        >
          {submitting ? 'Creating…' : 'Create League'}
        </button>
        <p className="text-xs text-white/30 text-center">
          New leagues start private in trial mode with the governance packet for
          their game pre-created. Finish the setup checklist, then go live.
        </p>
      </div>
    </main>
  )
}
