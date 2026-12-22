import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import AuthenticationDashboard from "@/components/pitboss/AuthenticationDashboard";

export const dynamic = "force-dynamic";

export default async function AuthenticationPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");
  return (
    <div className="mx-auto max-w-6xl p-6">
      <AuthenticationDashboard />
    </div>
  );
}
