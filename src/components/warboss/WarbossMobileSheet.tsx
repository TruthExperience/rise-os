"use client";

import type { Game, Weapon } from "@/lib/warboss/types";
import LoadoutDetail from "./LoadoutDetail";

export default function WarbossMobileSheet({
  open,
  weapon,
  game,
  onClose,
}: {
  open: boolean;
  weapon: Weapon | null;
  game: Game;
  onClose: () => void;
}) {
  if (!open || !weapon) return null;

  return (
    <div
      className="fixed inset-0 z-[70] lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close build sheet"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
      />

      <div className="absolute inset-x-0 bottom-0 flex max-h-[92vh] flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-[#0D110C] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: game.accent }}
            />
            <p
              id="sheet-title"
              className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55"
            >
              Build sheet // {game.name}
            </p>
          </div>

          <button
            autoFocus
            type="button"
            onClick={onClose}
            aria-label="Close build sheet"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
          <LoadoutDetail weapon={weapon} game={game} framed={false} />
        </div>
      </div>
    </div>
  );
}
