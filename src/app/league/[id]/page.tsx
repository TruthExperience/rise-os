"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { isSimRacing, sportEmoji, sportFamilyOf, sportLabel } from "@/lib/games/titles";
import { RiseLogo } from "@/components/ui/RiseLogo";

type NavCardData = {
  icon: string;
  label: string;
  sub: string;
  href: string;
  featured?: boolean;
};

type NavSection = {
  title: string;
  cards: NavCardData[];
};

type SportsStandings = {
  dynasty: {
    season_number: number;
    week: number;
    state_label?: string;
  } | null;
  rows: {
    id: string;
    name: string;
    abbreviation: string | null;
    logoUrl: string | null;
    emoji: string | null;
    games: number;
    wins: number;
    losses: number;
    ties: number;
    winPct: number;
  }[];
  gamesPlayed: number;
  gamesScheduled: number;
};

type RacingStandings = {
  season: string | null;
  standings?: {
    position: number;
    driver_id?: string;
    driver_name?: string;
    franchise_id?: string;
    team_name?: string;
    points: number;
  }[];
} | null;

function formatPct(value: number) {
  if (!Number.isFinite(value) || value <= 0) return ".000";
  return value.toFixed(3).replace(/^0/, "");
}

export default function LeagueDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [league, setLeague] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [canSeeStewards, setCanSeeStewards] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [sportsStandings, setSportsStandings] = useState<SportsStandings | null>(null);
  const [racingDrivers, setRacingDrivers] = useState<RacingStandings>(null);
  const [racingTeams, setRacingTeams] = useState<RacingStandings>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (id) fetchLeague();
  }, [id]);

  useEffect(() => {
    if (id && session?.user) checkStewardAccess();
  }, [id, session]);

  useEffect(() => {
    if (!league?.id) return;
    let cancelled = false;
    setSportsStandings(null);
    setRacingDrivers(null);
    setRacingTeams(null);
    setSummaryLoading(true);

    async function loadSummary() {
      try {
        if (isSimRacing(league.sport)) {
          const [driversRes, teamsRes] = await Promise.all([
            fetch(`/api/pitboss/standings?league_id=${league.id}&view=drivers`).catch(() => null),
            fetch(`/api/pitboss/standings?league_id=${league.id}&view=teams`).catch(() => null),
          ]);
          if (cancelled) return;
          setRacingDrivers(driversRes && driversRes.ok ? await driversRes.json() : null);
          setRacingTeams(teamsRes && teamsRes.ok ? await teamsRes.json() : null);
        } else {
          const res = await fetch(
            `/api/sportsboss/standings?league_id=${league.id}`
          ).catch(() => null);
          if (cancelled) return;
          setSportsStandings(res && res.ok ? await res.json() : null);
        }
      } catch {
        // The overview is optional; the cards below still work.
      } finally {
        if (!cancelled) setSummaryLoading(false);
      }
    }

    loadSummary();
    return () => {
      cancelled = true;
    };
  }, [league?.id, league?.sport]);

  async function fetchLeague() {
    setLoading(true);
    try {
      const res = await fetch(`/api/leagues/${id}`);
      if (res.ok) setLeague(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function checkStewardAccess() {
    try {
      const res = await fetch(`/api/leagues/${id}/steward-access`);
      if (res.ok) {
        const { hasAccess } = await res.json();
        setCanSeeStewards(hasAccess);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`/api/leagues/${id}`, {
        method: "PUT",
        body: formData,
      });
      if (res.ok) {
        const updated = await res.json();
        setLeague((prev: any) => ({ ...prev, logo_url: updated.logo_url }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  }

  if (status === "loading" || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <div className="h-10 w-10 rounded-full border-2 border-rise-red border-t-transparent animate-spin" />
      </main>
    );
  }

  if (!league) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rise-black">
        <p className="text-white/40">League not found.</p>
      </main>
    );
  }

  const racing = isSimRacing(league.sport);
  const family = sportFamilyOf(league.sport);
  const isCfb = family === "cfb";

  const teamSections: NavSection[] = [
    {
      title: "Season",
      cards: [
        {
          icon: "📅",
          label: "Calendar",
          sub: "Season schedule & weeks",
          href: `/season?league_id=${id}`,
        },
        {
          icon: "🏈",
          label: "Games",
          sub: "Schedule & scores",
          href: `/league/${id}/games`,
        },
        {
          icon: "🏆",
          label: "Standings",
          sub: "Season standings",
          href: `/sportsboss/standings?league_id=${id}`,
        },
      ],
    },
    {
      title: "SportsBoss",
      cards: [
        {
          icon: "⚖️",
          label: "Motions & votes",
          sub: "League governance",
          href: `/sportsboss?league_id=${id}`,
        },
        ...(isCfb
          ? [
              {
                icon: "🔍",
                label: "Scouting",
                sub: "CFB 27 recruit board for coaches",
                href: `/sportsboss/scouting?league_id=${id}`,
                featured: true,
              },
            ]
          : []),
        {
          icon: "🏟️",
          label: "Franchise",
          sub: "Teams & rosters",
          href: `/sportsboss/franchise?league_id=${id}`,
        },
        {
          icon: "📋",
          label: "Draft",
          sub: "Rookie & free-agent drafts",
          href: `/sportsboss/draft?league_id=${id}`,
        },
        {
          icon: "🎯",
          label: "Coaching",
          sub: "Coach tools & staff",
          href: `/sportsboss/coaching?league_id=${id}`,
        },
        {
          icon: "💬",
          label: "Discord bots",
          sub: "Rise Dynasty commands",
          href: "/sportsboss/discord",
        },
      ],
    },
    {
      title: "League",
      cards: [
        {
          icon: "📖",
          label: "Rulebook",
          sub: "Regulations & governance packet",
          href: `/league/${id}/rules`,
        },
      ],
    },
  ];

  const racingSections: NavSection[] = [
    {
      title: "Championships",
      cards: [
        {
          icon: "👑",
          label: "WDC Standings",
          sub: "World Drivers' Championship",
          href: `/pitboss/standings?league_id=${id}&view=drivers`,
        },
        {
          icon: "🏆",
          label: "WCC Standings",
          sub: "World Constructors' Championship",
          href: `/pitboss/standings?league_id=${id}&view=teams`,
        },
        {
          icon: "🏁",
          label: "Results",
          sub: "Race results by round",
          href: `/pitboss/results?league_id=${id}`,
        },
      ],
    },
    {
      title: "Race weekend",
      cards: [
        {
          icon: "📅",
          label: "Calendar",
          sub: "Racing calendar & rounds",
          href: `/season?league_id=${id}`,
        },
        {
          icon: "📊",
          label: "Telemetry",
          sub: "Live telemetry & uploads",
          href: "/pitboss/telemetry",
        },
        {
          icon: "🔧",
          label: "Setup Generator",
          sub: "Setups tuned by feedback",
          href: "/pitboss/setups",
        },
        {
          icon: "🏎️",
          label: "FM Setups",
          sub: "F1 Manager setup solver",
          href: "/pitboss/fm-setups",
        },
        {
          icon: "🪪",
          label: "Drivers",
          sub: "Driver profiles",
          href: "/pitboss/drivers",
        },
        {
          icon: "🎓",
          label: "Certification",
          sub: "PitBoss exams",
          href: "/pitboss/cert",
        },
      ],
    },
    {
      title: "Stewarding",
      cards: [
        {
          icon: "⚠️",
          label: "Incidents",
          sub: "File a report",
          href: "/pitboss/incidents",
        },
        {
          icon: "📋",
          label: "Penalty Ledger",
          sub: "Penalty points & history",
          href: "/pitboss/penalties",
        },
        {
          icon: "⚖️",
          label: "Appeals",
          sub: "Review & track appeals",
          href: "/pitboss/appeals",
        },
        ...(canSeeStewards
          ? [
              {
                icon: "🧑‍⚖️",
                label: "Steward Panel",
                sub: "Incidents & decisions",
                href: `/pitboss/steward?league_id=${id}`,
              },
              {
                icon: "📝",
                label: "Enter Results",
                sub: "Type rows or upload a screenshot",
                href: `/pitboss/steward/results?league_id=${id}`,
                featured: true,
              },
              {
                icon: "🛠️",
                label: "Admin",
                sub: "Rulebook & certifications",
                href: `/pitboss/admin?league_id=${id}`,
              },
            ]
          : []),
      ],
    },
    {
      title: "League",
      cards: [
        {
          icon: "📖",
          label: "Rulebook",
          sub: "Regulations",
          href: `/league/${id}/rules`,
        },
      ],
    },
  ];

  const sections = racing ? racingSections : teamSections;
  const wdcTop = (racingDrivers?.standings ?? []).slice(0, 3);
  const wccTop = (racingTeams?.standings ?? []).slice(0, 3);
  const racingSeason = racingDrivers?.season ?? racingTeams?.season ?? null;

  return (
    <main className="min-h-screen bg-rise-black px-4 py-8 pb-24">
      <div className="mb-6 flex items-center justify-between gap-3">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-white/40 text-sm"
        >
          ← Back
        </button>
        <Link href="/dashboard" aria-label="Rise OS dashboard" className="inline-flex">
          <RiseLogo size="sm" />
        </Link>
      </div>

      {/* League header */}
      <div className="flex flex-col items-center mb-8">
        <button
          onClick={() => fileRef.current?.click()}
          className="relative mb-4 group"
          disabled={uploading}
        >
          {league.logo_url ? (
            <img
              src={league.logo_url}
              alt={league.name}
              className="w-24 h-24 rounded-2xl object-cover border border-white/10"
            />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-4xl">
              {sportEmoji(league.sport)}
            </div>
          )}
          <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center opacity-0 group-active:opacity-100 transition-opacity">
            <span className="text-white text-xs font-bold">
              {uploading ? "Uploading..." : "Change"}
            </span>
          </div>
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleLogoUpload}
        />

        <h1 className="text-2xl font-black text-white text-center">{league.name}</h1>
        <p className="text-white/30 text-xs uppercase tracking-widest mt-1">
          {sportLabel(league.sport)} · {racing ? "Sim racing" : "Team sport"}
        </p>
      </div>

      {/* Overview */}
      <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/30">
              Season overview
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {racing
                ? racingSeason
                  ? `Season ${racingSeason}`
                  : "Racing league"
                : sportsStandings?.dynasty
                  ? `Season ${sportsStandings.dynasty.season_number} · Week ${sportsStandings.dynasty.week}`
                  : "Team-sport league"}
            </p>
            {!racing && sportsStandings?.dynasty?.state_label && (
              <p className="mt-0.5 text-xs text-white/40">
                {sportsStandings.dynasty.state_label}
              </p>
            )}
          </div>
          {!racing && sportsStandings && (
            <p className="text-right text-[11px] text-white/40">
              {sportsStandings.gamesPlayed} of {sportsStandings.gamesScheduled}{" "}
              games played
            </p>
          )}
        </div>

        {summaryLoading ? (
          <p className="mt-4 text-xs text-white/30">Loading standings…</p>
        ) : racing ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/30">
                WDC top 3
              </p>
              {wdcTop.length > 0 ? (
                <div className="mt-2 space-y-1.5">
                  {wdcTop.map((row) => (
                    <div
                      key={row.driver_id ?? row.position}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span className="w-4 text-white/30">{row.position}</span>
                      <span className="flex-1 truncate text-white/80">
                        {row.driver_name ?? "—"}
                      </span>
                      <span className="font-mono text-white">{row.points} pts</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-white/30">
                  No WDC results recorded yet.
                </p>
              )}
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-white/30">
                WCC top 3
              </p>
              {wccTop.length > 0 ? (
                <div className="mt-2 space-y-1.5">
                  {wccTop.map((row) => (
                    <div
                      key={row.franchise_id ?? row.position}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span className="w-4 text-white/30">{row.position}</span>
                      <span className="flex-1 truncate text-white/80">
                        {row.team_name ?? "—"}
                      </span>
                      <span className="font-mono text-white">{row.points} pts</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-white/30">
                  No WCC results recorded yet.
                </p>
              )}
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-4">
              <Link
                href={`/pitboss/standings?league_id=${id}&view=drivers`}
                className="text-xs font-semibold text-rise-red"
              >
                Full WDC standings →
              </Link>
              <Link
                href={`/pitboss/standings?league_id=${id}&view=teams`}
                className="text-xs font-semibold text-rise-red"
              >
                Full WCC standings →
              </Link>
            </div>
          </div>
        ) : sportsStandings && sportsStandings.rows.length > 0 ? (
          <div className="mt-4">
            <div className="space-y-1.5">
              {sportsStandings.rows.slice(0, 3).map((row, i) => (
                <div key={row.id} className="flex items-center gap-2 text-xs">
                  <span className="w-4 text-white/30">{i + 1}</span>
                  {row.logoUrl ? (
                    <img
                      src={row.logoUrl}
                      alt=""
                      className="h-5 w-5 rounded object-cover border border-white/10"
                    />
                  ) : (
                    <span className="w-5 text-center">{row.emoji ?? "•"}</span>
                  )}
                  <span className="flex-1 truncate text-white/80">{row.name}</span>
                  <span className="text-white/40 whitespace-nowrap">
                    {row.wins}–{row.losses}
                    {row.ties ? `–${row.ties}` : ""}
                  </span>
                  <span className="w-12 text-right font-mono text-white">
                    {formatPct(row.winPct)}
                  </span>
                </div>
              ))}
            </div>
            {sportsStandings.gamesPlayed === 0 && (
              <p className="mt-2 text-xs text-white/30">
                No results recorded yet — standings show 0–0 until scores are entered.
              </p>
            )}
            <Link
              href={`/sportsboss/standings?league_id=${id}`}
              className="mt-2 inline-block text-xs font-semibold text-rise-red"
            >
              Full standings →
            </Link>
          </div>
        ) : (
          <p className="mt-4 text-xs text-white/30">
            No teams or results in Rise OS yet.
          </p>
        )}
      </div>

      {/* Tool sections */}
      {sections.map((section) => (
        <div key={section.title} className="mb-6">
          <p className="text-white/30 text-xs uppercase tracking-widest mb-3">
            {section.title}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {section.cards.map((card) => (
              <NavCard
                key={card.label}
                icon={card.icon}
                label={card.label}
                sub={card.sub}
                featured={card.featured}
                onClick={() => router.push(card.href)}
              />
            ))}
          </div>
        </div>
      ))}

      {/* Info rows */}
      <p className="text-white/30 text-xs uppercase tracking-widest mb-3">Info</p>
      <div className="flex flex-col gap-3">
        <InfoRow label="Visibility" value={league.is_public ? "Public" : "Private"} />
        <InfoRow label="Seasons" value={league.season_count ?? 0} />
        <InfoRow
          label="Created"
          value={new Date(league.created_at).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        />
        {league.discord_server_id && (
          <InfoRow label="Discord" value={league.discord_server_id} />
        )}
      </div>
    </main>
  );
}

function NavCard({
  icon,
  label,
  sub,
  featured,
  onClick,
}: {
  icon: string;
  label: string;
  sub: string;
  featured?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl p-4 flex flex-col gap-1 text-left active:scale-[0.98] transition-transform border ${
        featured
          ? "border-rise-red/50 bg-rise-red/10"
          : "border-white/10 bg-white/5"
      }`}
    >
      <span className="text-2xl">{icon}</span>
      <p className="text-sm font-bold text-white">{label}</p>
      <p className="text-[10px] text-white/30">{sub}</p>
    </button>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 flex items-center justify-between">
      <span className="text-white/40 text-sm">{label}</span>
      <span className="text-white text-sm font-semibold">{String(value)}</span>
    </div>
  );
}
