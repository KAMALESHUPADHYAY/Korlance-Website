import { redirect } from "next/navigation";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";
import { AdminShell } from "@/components/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { getAllBatches, getOrCreateProgramConfig } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [config, batches] = await Promise.all([
    getOrCreateProgramConfig(),
    getAllBatches(),
  ]);

  return (
    <AdminShell adminEmail={session.email}>
      <AdminSettingsClient
        initialConfig={{
          regFeeOption1: config.regFeeOption1,
          regFeeOption2: config.regFeeOption2,
          onlineProgramFee: config.onlineProgramFee,
          offlineProgramFee: config.offlineProgramFee,
          adjustRegFeeAgainstProgramFee: config.adjustRegFeeAgainstProgramFee,
          stipendMaxText: config.stipendMaxText,
          stipendEligibility: config.stipendEligibility,
          stipendCriteria: config.stipendCriteria,
          stipendWhoPays: config.stipendWhoPays,
          stipendPaymentDate: config.stipendPaymentDate,
          stipendDisclaimer: config.stipendDisclaimer,
        }}
        initialBatches={batches.map((b) => ({
          id: b.id,
          name: b.name,
          startDate: b.startDate,
          isActive: b.isActive,
        }))}
      />
    </AdminShell>
  );
}
