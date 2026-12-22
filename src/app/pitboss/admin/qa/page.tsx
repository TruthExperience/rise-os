import { redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import QaDashboard from "@/components/pitboss/QaDashboard";

export const dynamic = "force-dynamic";

export default async function QaPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");
  return (
    <div className="mx-auto max-w-6xl p-6">
      <QaDashboard />
    </div>
  );
}
