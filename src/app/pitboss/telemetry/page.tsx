import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import { getStewardLeagueIds, listTelemetrySessionsForDriver } from "@/lib/telemetry";
import { getStewardLeagues } from "@/lib/pitboss/telemetryPorts";
import TelemetryConnectionPanel from "@/components/pitboss/TelemetryConnectionPanel";

export const dynamic = "force-dynamic";

export default async function TelemetryListPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");

  const stewardLeagueIds = await getStewardLeagueIds(driver.id);
  const [sessions, stewardLeagues] = await Promise.all([
    listTelemetrySessionsForDriver(driver.id, stewardLeagueIds),
    getStewardLeagues(driver.id),
  ]);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
          Telemetry Sessions
        </h1>
        <div className="flex items-center gap-2">
          {stewardLeagues.length > 0 && (
            <>
              <Link
                href="/pitboss/telemetry/compliance"
                className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
              >
                Compliance
              </Link>
              <Link
                href="/pitboss/race-director"
                className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
              >
                Live Race Director
              </Link>
            </>
          )}
          <Link
            href="/pitboss/telemetry/upload"
            className="rounded-md bg-[#E8284A] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#C91E3B]"
          >
            Upload telemetry
          </Link>
        </div>
      </div>

      {/* Port assignment stays hidden until the telemetry VM exists. */}
      <TelemetryConnectionPanel
        host={process.env.TELEMETRY_UDP_HOST?.trim() || null}
        stewardLeagues={stewardLeagues}
      />

      {sessions.length === 0 ? (
        <p className="font-mono text-sm text-[#5B6572]">No telemetry sessions found.</p>
      ) : (
        <div className="divide-y divide-[#262B33] overflow-hidden rounded-md border border-[#262B33]">
          {sessions.map((s) => (
            <Link
              key={s.sessionUid}
              href={`/pitboss/telemetry/${encodeURIComponent(s.sessionUid)}`}
              className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-[#14181D]"
            >
              <div>
                <div className="font-mono text-sm text-[#E7EAEE]">
                  {s.trackName ?? "Unknown Circuit"}
                  {s.driverName && (
                    <span className="text-[#5B6572]"> · {s.driverName}</span>
                  )}
                </div>
                <div className="font-mono text-xs text-[#5B6572]">
                  {s.lapCount} lap{s.lapCount === 1 ? "" : "s"} ·{" "}
                  {new Date(s.uploadedAt).toLocaleString()}
                  {s.source === "live_udp" && ` · live UDP${s.status ? ` · ${s.status}` : ""}`}
                  {s.driverId !== driver.id && " · steward view"}
                </div>
              </div>
              <span className="font-mono text-xs text-[#5B6572]">→</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
