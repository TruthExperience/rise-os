import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import InfrastructureDashboard from "@/components/pitboss/InfrastructureDashboard";

export const dynamic = "force-dynamic";

export default async function InfrastructurePage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");
  return (
    <div className="mx-auto max-w-6xl p-6">
      <InfrastructureDashboard />
    </div>
  );
}
