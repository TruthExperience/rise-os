// src/app/page.tsx
import Link from "next/link";
import { getPublicLeagues } from "@/lib/public-league";
import { isSimRacing } from "@/lib/games/titles";
import { RiseLogo } from "@/components/ui/RiseLogo";

export const revalidate = 300;

const STEPS = [
  {
    n: "01",
    title: "Check in",
    body: "Discord check-ins for race rounds and team-sport matchups, with reminders aimed at the people who have not answered.",
  },
  {
    n: "02",
    title: "Prepare",
    body: "Live telemetry and setups for racing. Rosters, drafts and CFB 27 scouting boards for team sports.",
  },
  {
    n: "03",
    title: "Results",
    body: "Record results in the app, import a file or a screenshot, and post them to Discord. Standings update from the results.",
  },
  {
    n: "04",
    title: "Govern and steward",
    body: "Rule changes through SportsBoss motions and votes. Racing incidents, steward decisions, penalties, appeals and an AI steward grounded in your rulebook.",
  },
];

const LEAGUE_COUNT_TIMEOUT_MS = 900;

type LeagueStats = { total: number; racing: number; sports: number };

// The league count is a nice-to-have on the landing page. Do not let a slow
// or unavailable Supabase hold the public page open; time out and show zero.
async function loadLeagueStats(): Promise<LeagueStats> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const leagues = await Promise.race([
      getPublicLeagues(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("public leagues lookup timed out")),
          LEAGUE_COUNT_TIMEOUT_MS,
        );
      }),
    ]);
    const racing = leagues.filter((l) => isSimRacing(l.sport)).length;
    return { total: leagues.length, racing, sports: leagues.length - racing };
  } catch {
    return { total: 0, racing: 0, sports: 0 };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export default async function Home() {
  const stats = await loadLeagueStats();

  return (
    <main className="min-h-screen bg-rise-black px-6 pb-24 pt-10">
      <div className="mx-auto max-w-xl">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Rise OS home" className="inline-flex">
            <RiseLogo />
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/60 transition hover:text-white"
          >
            Sign in
          </Link>
        </div>

        {/* Hero */}
        <h1 className="mt-16 text-5xl font-black leading-[1.05] tracking-tight text-white">
          Run the league.
          <br />
          <span className="text-rise-red">Keep it fair.</span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-white/60">
          Run sports leagues and sim racing from one place. Check-ins,
          calendars, results, standings, governance, stewarding and coaching
          work through Discord and the app.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/login"
            className="rounded-md bg-rise-red px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Sign in
          </Link>
          <Link
            href="/directory"
            className="rounded-md border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white/80 transition hover:text-white"
          >
            Browse leagues
          </Link>
        </div>

        <p className="mt-3 text-xs text-white/30">
          Sign in with Discord or email.
        </p>

        {stats.total > 0 && (
          <p className="mt-6 text-xs uppercase tracking-widest text-white/30">
            {stats.total} active {stats.total === 1 ? "league" : "leagues"} on
            Rise OS — {stats.sports} team{" "}
            {stats.sports === 1 ? "sport" : "sports"} · {stats.racing} sim
            racing
          </p>
        )}

        {/* Every part of the app */}
        <p className="mb-3 mt-16 text-xs uppercase tracking-widest text-white/30">
          One app, every league
        </p>
        <div className="space-y-3">
          <Link
            href="/sportsboss"
            className="group block rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-rise-red/50"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rise-red">
                  SportsBoss // Team sports
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  Run your dynasty league.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-white/50">
                  Motions and votes, calendars and scores, standings,
                  franchises, drafts, CFB 27 scouting and coaching, working
                  with the Rise Dynasty Discord bot.
                </p>
              </div>
              <span
                aria-hidden
                className="text-xl text-rise-red/70 transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </div>
          </Link>

          <Link
            href="/pitboss"
            className="group block rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-rise-red/50"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rise-red">
                  PitBoss // Sim racing
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  Race weekends, end to end.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-white/50">
                  Check-ins, live telemetry, setups, WDC and WCC standings,
                  race results, stewards, penalties and appeals, working with
                  the PitBoss Discord bot.
                </p>
              </div>
              <span
                aria-hidden
                className="text-xl text-rise-red/70 transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </div>
          </Link>

          <Link
            href="/warboss"
            className="group block rounded-2xl border border-[rgba(217,255,67,0.25)] bg-[rgba(217,255,67,0.06)] p-5 transition hover:border-[rgba(217,255,67,0.5)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D9FF43]">
                  Warboss // Field guide
                </p>
                <p className="mt-1 text-lg font-bold text-white">
                  Know what wins.
                </p>
                <p className="mt-1 text-sm leading-relaxed text-white/50">
                  Live Call of Duty, Battlefield, Delta Force and WARDOGS
                  boards, with full builds, short field guides and campaign
                  walkthroughs with collectibles.
                </p>
              </div>
              <span
                aria-hidden
                className="text-xl text-[#D9FF43]/70 transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </div>
          </Link>
        </div>

        {/* How a league week runs */}
        <p className="mb-3 mt-16 text-xs uppercase tracking-widest text-white/30">
          A league week, end to end
        </p>
        <div className="space-y-3">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="rounded-2xl border border-white/10 bg-white/5 p-5"
            >
              <p className="font-mono text-xs text-rise-red">{s.n}</p>
              <p className="mt-1 text-lg font-bold text-white">{s.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/50">
                {s.body}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-16 text-center text-xs text-white/20">
          TOPS Ecosystem · Rise OS beta 1.0
        </p>
      </div>
    </main>
  );
}
