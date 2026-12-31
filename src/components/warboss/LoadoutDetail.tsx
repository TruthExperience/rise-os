import { tierBadgeStyle } from "@/lib/warboss/tier";
import type { Game, Weapon } from "@/lib/warboss/types";
import { buildCopyText } from "@/lib/warboss/weapons";
import CopyButton from "./CopyButton";

interface LoadoutDetailProps {
  weapon: Weapon;
  game: Game;
  framed?: boolean;
}

export default function LoadoutDetail({
  weapon,
  game,
  framed = true,
}: LoadoutDetailProps) {
  const buildUnit =
    game.id === "r6-siege-x"
      ? weapon.build.length === 1
        ? "loadout slot"
        : "loadout slots"
      : game.id === "arc-raiders"
        ? weapon.build.length === 1
          ? "mod"
          : "mods"
        : weapon.build.length === 1
          ? "attachment"
          : "attachments";

  return (
    <article
      className={
        framed
          ? "overflow-hidden rounded-2xl border bg-[#0D110C]"
          : "bg-[#0D110C]"
      }
      style={framed ? { borderColor: game.accentBorder } : undefined}
    >
      {framed && (
        <div aria-hidden className="h-1 w-full" style={{ backgroundColor: game.accent }} />
      )}

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: game.accent }}
            >
              {game.name} <span className="text-white/25">//</span>{" "}
              <span className="text-white/50">{weapon.rankLabel}</span>
            </p>
            <h3 className="mt-2 break-words text-[2rem] font-black uppercase leading-[0.95] tracking-[-0.03em] text-white sm:text-[2.6rem]">
              {weapon.name}
            </h3>
            <p className="mt-2 text-xs text-white/50 sm:text-sm">
              {weapon.className} <span className="text-white/25">/</span>{" "}
              {weapon.roleLabel}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl border font-mono text-2xl font-black"
              style={tierBadgeStyle(weapon.tier, game.accent)}
            >
              {weapon.tier}
            </div>
            <p className="font-mono text-[9px] uppercase tracking-wider text-white/40">
              {weapon.tierLabel}
            </p>
          </div>
        </div>

        {weapon.stats.length > 0 && (
          <dl
            className="mt-5 grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${Math.min(weapon.stats.length, 3)}, minmax(0, 1fr))`,
            }}
          >
            {weapon.stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5"
              >
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-sm font-bold leading-tight text-white sm:text-base">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
              The build
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {weapon.build.length} {buildUnit}
            </p>
          </div>
          <CopyButton
            text={buildCopyText(weapon, game)}
            label="Copy build"
            className="shrink-0"
          />
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {weapon.build.map((slot, index) => (
            <div
              key={`${index}-${slot.slot}-${slot.item}`}
              className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-black/20 px-3 py-2.5"
            >
              <span className="mt-0.5 font-mono text-[9px] text-white/25">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                  {slot.slot}
                </p>
                <p className="mt-0.5 text-[13px] font-bold leading-snug text-white">
                  {slot.item}
                </p>
              </div>
            </div>
          ))}
        </div>

        {weapon.code && (
          <div className="mt-3 flex flex-col gap-2.5 rounded-xl border border-dashed border-white/15 bg-black/25 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                In-game loadout code
              </p>
              <p className="mt-1 break-all font-mono text-xs font-bold tracking-wide text-white">
                {weapon.code}
              </p>
            </div>
            <CopyButton
              text={weapon.code}
              label="Copy code"
              className="shrink-0"
            />
          </div>
        )}

        <div className="mt-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Why it works
          </p>
          <ul className="mt-3 space-y-2">
            {weapon.why.map((point) => (
              <li
                key={point}
                className="flex gap-2.5 text-[13px] leading-relaxed text-white/65"
              >
                <span
                  aria-hidden
                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45"
                  style={{ backgroundColor: game.accent }}
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="mt-5 rounded-xl border-l-2 py-3 pl-4 pr-2"
          style={{
            borderLeftColor: game.accent,
            backgroundColor: game.accentSoft,
          }}
        >
          <p
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: game.accent }}
          >
            How to run it
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">
            {weapon.howTo}
          </p>
        </div>

        <div className="mt-5 grid gap-3 border-t border-white/[0.07] pt-4 sm:grid-cols-2">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
              {weapon.pairLabel}
            </p>
            <p className="mt-1 text-[13px] font-semibold leading-snug text-white/80">
              {weapon.pair}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
              Build source
            </p>
            <a
              href={weapon.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-white/70 underline decoration-white/20 underline-offset-4 transition hover:text-white"
            >
              {weapon.source.name} <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
