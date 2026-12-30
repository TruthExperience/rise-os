import Link from "next/link";
import { BRAND_ACCENT } from "@/lib/warboss/weapons";
import { RiseLogo } from "@/components/ui/RiseLogo";

export function WarbossLogo({ size = "md" }: { size?: "sm" | "md" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl text-[#090B08] ${
        size === "sm" ? "h-8 w-8" : "h-9 w-9"
      }`}
      style={{ backgroundColor: BRAND_ACCENT }}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[55%] w-[55%]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M3 6l4.2 12 4.8-8.2 4.8 8.2L21 6" />
      </svg>
    </span>
  );
}

export function WarbossHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080A08]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/warboss"
          aria-label="Warboss home"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
        >
          <WarbossLogo />
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-black tracking-tight text-white">
              WARBOSS<span style={{ color: BRAND_ACCENT }}>.</span>
            </span>
            <span className="mt-1 hidden font-mono text-[8px] uppercase tracking-[0.2em] text-white/35 sm:block">
              Meta loadouts // field + campaign guides
            </span>
          </span>
        </Link>

        <nav
          aria-label="Warboss sections"
          className="hidden items-center gap-6 md:flex"
        >
          <a
            href="#meta"
            className="text-[13px] font-medium text-white/55 transition hover:text-white"
          >
            Meta board
          </a>
          <a
            href="#guides"
            className="text-[13px] font-medium text-white/55 transition hover:text-white"
          >
            Field guides
          </a>
          <a
            href="#campaign"
            className="text-[13px] font-medium text-white/55 transition hover:text-white"
          >
            Campaign
          </a>
          <a
            href="#sources"
            className="text-[13px] font-medium text-white/55 transition hover:text-white"
          >
            Sources
          </a>
        </nav>

        <Link
          href="/"
          aria-label="Rise OS home"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 transition hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
        >
          <RiseLogo size="xs" />
          <span aria-hidden className="text-xs text-white/40">↗</span>
        </Link>
      </div>
    </header>
  );
}

export function WarbossFooter() {
  return (
    <footer className="border-t border-white/[0.07]">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <WarbossLogo size="sm" />
              <span className="text-lg font-black tracking-tight text-white">
                WARBOSS<span style={{ color: BRAND_ACCENT }}>.</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/45">
              Meta loadouts, field guides and campaign walkthroughs for live
              COD, Battlefield, Delta Force, WARDOGS, PUBG, Rainbow Six Siege X
              and ARC Raiders boards.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-white/50"
          >
            <a href="#meta" className="transition hover:text-white">
              Meta board
            </a>
            <a href="#guides" className="transition hover:text-white">
              Field guides
            </a>
            <a href="#campaign" className="transition hover:text-white">
              Campaign
            </a>
            <a href="#sources" className="transition hover:text-white">
              Sources
            </a>
            <Link href="/" className="transition hover:text-white">
              Rise OS ↗
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/[0.06] pt-5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/30 sm:flex-row sm:justify-between">
          <span>Warboss // A Rise OS field guide</span>
          <span>Independent fan project · Snapshot 25 Dec 2026</span>
        </div>
      </div>
    </footer>
  );
}
