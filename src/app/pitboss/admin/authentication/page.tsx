import { notFound, redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/pitboss/infra-data";
import AuthenticationDashboard from "@/components/pitboss/AuthenticationDashboard";

export const dynamic = "force-dynamic";

export default async function AuthenticationPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");
  if (!(await isPlatformAdmin(driver))) notFound();
  return (
    <div className="mx-auto max-w-6xl p-6">
      <AuthenticationDashboard />
    </div>
  );
}
