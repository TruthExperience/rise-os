import { notFound, redirect } from "next/navigation";
import { getAuthedDriver } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/pitboss/infra-data";
import QaDashboard from "@/components/pitboss/QaDashboard";

export const dynamic = "force-dynamic";

export default async function QaPage() {
  const driver = await getAuthedDriver();
  if (!driver) redirect("/login");
  if (!(await isPlatformAdmin(driver))) notFound();
  return (
    <div className="mx-auto max-w-6xl p-6">
      <QaDashboard />
    </div>
  );
}
