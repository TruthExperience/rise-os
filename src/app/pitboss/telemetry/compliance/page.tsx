import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import ComplianceDashboard from "@/components/pitboss/ComplianceDashboard";

export const dynamic = "force-dynamic";

export default async function TelemetryCompliancePage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");

  return (
    <div className="mx-auto max-w-6xl p-6">
      <ComplianceDashboard />
    </div>
  );
}
