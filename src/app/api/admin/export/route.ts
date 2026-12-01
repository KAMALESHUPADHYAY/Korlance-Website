import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getOrCreateProgramConfig, prisma } from "@/lib/prisma";
import { computeStage2AmountRupees } from "@/lib/razorpay";
import { escapeCsvCell } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [config, registrations] = await Promise.all([
    getOrCreateProgramConfig(),
    prisma.registration.findMany({
      include: {
        payments: { where: { status: "CAPTURED" }, orderBy: { createdAt: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const headers = [
    "Registration ID",
    "Full Name",
    "Email",
    "Mobile",
    "State",
    "City",
    "College/Org",
    "Qualification",
    "Year",
    "Domain",
    "Mode",
    "Batch",
    "Status",
    "Stage 1 Paid (INR)",
    "Stage 2 Paid (INR)",
    "Outstanding (INR)",
    "Payment IDs",
    "Email Failed",
    "Created At",
  ];

  const rows = registrations.map((r) => {
    const outstanding =
      r.stage2PaidAmount > 0 || r.status === "REFUNDED"
        ? 0
        : computeStage2AmountRupees(r.mode, r.stage1PaidAmount, config);
    const paymentIds = r.payments
      .map((p) => p.razorpayPaymentId || p.razorpayOrderId)
      .join(" | ");

    return [
      r.registrationCode,
      r.fullName,
      r.email,
      r.mobile,
      r.state,
      r.city,
      r.collegeOrOrg,
      r.qualification,
      r.graduationYear,
      r.domain,
      r.mode,
      r.preferredBatch,
      r.status,
      r.stage1PaidAmount,
      r.stage2PaidAmount,
      outstanding,
      paymentIds,
      r.emailFailed ? "YES" : "NO",
      r.createdAt.toISOString(),
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csv = [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="korlance-registrations-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
