import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import TelemetryDashboard from "@/components/pitboss/TelemetryDashboard";

export const dynamic = "force-dynamic";

export default async function SharedTelemetryPage({
  params,
}: {
  params: { token: string };
}) {
  const admin = createAdminClient();
  const { data: link } = await admin
    .schema("pitboss")
    .from("telemetry_share_links")
    .select("session_uid")
    .eq("token", params.token)
    .maybeSingle();

  if (!link) notFound();

  return <TelemetryDashboard sessionUid={link.session_uid} shareToken={params.token} shared />;
}
