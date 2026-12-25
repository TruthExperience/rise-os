'use client'

// Warboss — Call of Duty and Battlefield weapons and guides. Reads the static
// catalog in src/lib/warboss/catalog.ts. No weapon stats are shown until they
// come from a verified source.
import { useState } from 'react'
import Link from 'next/link'
import {
  WARBOSS_GAMES,
  WARBOSS_GAME_EMOJI,
  WARBOSS_GAME_LABELS,
  WARBOSS_GAME_TAGLINES,
  WARBOSS_GUIDES,
  WARBOSS_WEAPONS,
  guidesForGame,
  weaponClassesForGame,
  weaponsForGame,
  type WarbossGame,
} from '@/lib/warboss/catalog'

export default function WarbossPage() {
  const [game, setGame] = useState<WarbossGame>('cod')
  const [weaponClass, setWeaponClass] = useState<string>('All')

  const classes = ['All', ...weaponClassesForGame(WARBOSS_WEAPONS, game)]
  const weapons = weaponsForGame(WARBOSS_WEAPONS, game).filter(
    (weapon) => weaponClass === 'All' || weapon.weaponClass === weaponClass
  )
  const guides = guidesForGame(WARBOSS_GUIDES, game)

  function pickGame(next: WarbossGame) {
    setGame(next)
    setWeaponClass('All')
  }

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">
            War<span className="text-rise-red">boss</span>
          </h1>
          <p className="mt-1 text-xs uppercase tracking-widest text-white/30">
            Weapons &amp; Guides
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/50 hover:text-white"
        >
          Dashboard
        </Link>
      </div>

      {/* Game picker */}
      <div className="mb-2 flex gap-2">
        {WARBOSS_GAMES.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => pickGame(id)}
            className={`flex-1 rounded-xl border px-4 py-3 text-left transition ${
              game === id
                ? 'border-rise-red/40 bg-rise-red/10 text-white'
                : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
            }`}
          >
            <span className="mr-2">{WARBOSS_GAME_EMOJI[id]}</span>
            <span className="text-sm font-bold">{WARBOSS_GAME_LABELS[id]}</span>
          </button>
        ))}
      </div>
      <p className="mb-6 text-xs text-white/40">{WARBOSS_GAME_TAGLINES[game]}</p>

      {/* Weapon class filter */}
      <div className="mb-3 flex flex-wrap gap-2">
        {classes.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setWeaponClass(name)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              weaponClass === name
                ? 'border-rise-red/40 bg-rise-red/10 text-rise-red'
                : 'border-white/10 bg-white/5 text-white/50 hover:text-white'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Weapons */}
      <p className="mb-2 text-xs uppercase tracking-widest text-white/30">
        Weapons
      </p>
      <div className="flex flex-col gap-3">
        {weapons.map((weapon) => (
          <div
            key={weapon.id}
            className="rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-white/30">
                {weapon.weaponClass}
              </p>
              <p className="text-sm font-bold leading-tight text-white">
                {weapon.name}
              </p>
            </div>

            <p className="mt-2 text-xs text-white/50">{weapon.overview}</p>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-white/30">
                  Starter setup
                </p>
                <ul className="mt-1 list-disc pl-4 text-xs text-white/60">
                  {weapon.setup.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-white/30">
                  Tips
                </p>
                <ul className="mt-1 list-disc pl-4 text-xs text-white/60">
                  {weapon.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[10px] text-white/25">
        Weapon stats are not listed yet. They will be added when they come from a
        verified source.
      </p>

      {/* Guides */}
      <p className="mb-2 mt-8 text-xs uppercase tracking-widest text-white/30">
        Guides
      </p>
      <div className="flex flex-col gap-3">
        {guides.map((guide) => (
          <details
            key={guide.id}
            className="rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <summary className="cursor-pointer list-none">
              <span className="text-[10px] uppercase tracking-widest text-white/30">
                {guide.topic}
              </span>
              <p className="text-sm font-bold text-white">{guide.title}</p>
              <p className="mt-1 text-xs text-white/50">{guide.summary}</p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-rise-red">
                Show steps
              </p>
            </summary>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs text-white/60">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        ))}
      </div>

      <p className="mt-8 text-center text-[10px] text-white/20">
        Tune every setup in the game.
      </p>
    </main>
  )
}
