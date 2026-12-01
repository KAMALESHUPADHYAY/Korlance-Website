import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { AdminShell } from "@/components/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { getAllBatches } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  let batchNames: string[] = [];
  try {
    const batches = await getAllBatches();
    batchNames = batches.map((b) => b.name);
  } catch {
    batchNames = [];
  }

  return (
    <AdminShell adminEmail={session.email}>
      <AdminDashboardClient batches={batchNames} />
    </AdminShell>
  );
}
