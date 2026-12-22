import { notFound, redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/pitboss/infra-data";
import InfrastructureDashboard from "@/components/pitboss/InfrastructureDashboard";

export const dynamic = "force-dynamic";

export default async function InfrastructurePage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");
  if (!(await isPlatformAdmin(driver))) notFound();
  return (
    <div className="mx-auto max-w-6xl p-6">
      <InfrastructureDashboard />
    </div>
  );
}
