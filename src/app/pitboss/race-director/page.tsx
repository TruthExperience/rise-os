import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import RaceDirectorDashboard from "@/components/pitboss/RaceDirectorDashboard";

export const dynamic = "force-dynamic";

export default async function RaceDirectorPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");

  return (
    <div className="mx-auto max-w-6xl p-6">
      <RaceDirectorDashboard />
    </div>
  );
}
