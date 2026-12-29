import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import { getStewardLeagues } from "@/lib/pitboss/telemetryPorts";
import TelemetryConnectionPanel from "@/components/pitboss/TelemetryConnectionPanel";

export const dynamic = "force-dynamic";

export default async function TelemetryPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");

  // Racing leagues only need telemetry for UDP port assignment. The section
  // stays hidden everywhere until the telemetry VM exists, signalled by
  // TELEMETRY_UDP_HOST being set.
  const host = process.env.TELEMETRY_UDP_HOST?.trim() || null;
  if (!host) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <h1 className="mb-4 font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
          Telemetry
        </h1>
        <p className="font-mono text-sm text-[#5B6572]">
          Telemetry is not available yet.
        </p>
      </div>
    );
  }

  const stewardLeagues = await getStewardLeagues(driver.id);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
          Telemetry
        </h1>
      </div>

      <TelemetryConnectionPanel host={host} stewardLeagues={stewardLeagues} />
    </div>
  );
}
