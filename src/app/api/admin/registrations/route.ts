import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getOrCreateProgramConfig, prisma } from "@/lib/prisma";
import { computeStage2AmountRupees } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const mode = searchParams.get("mode")?.trim() || "";
  const domain = searchParams.get("domain")?.trim() || "";
  const batch = searchParams.get("batch")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";

  const where: Record<string, unknown> = {};
  if (mode === "ONLINE" || mode === "OFFLINE") where.mode = mode;
  if (domain) where.domain = domain;
  if (batch) where.preferredBatch = batch;
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { registrationCode: { contains: q, mode: "insensitive" } },
      { fullName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { mobile: { contains: q, mode: "insensitive" } },
      {
        payments: {
          some: {
            OR: [
              { razorpayPaymentId: { contains: q, mode: "insensitive" } },
              { razorpayOrderId: { contains: q, mode: "insensitive" } },
            ],
          },
        },
      },
    ];
  }

  const [config, registrations, allForStats, recentAudit] = await Promise.all([
    getOrCreateProgramConfig(),
    prisma.registration.findMany({
      where,
      include: {
        payments: { orderBy: { createdAt: "asc" } },
        emailLogs: { orderBy: { createdAt: "desc" }, take: 5 },
        certificates: { orderBy: { issuedAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
      take: 250,
    }),
    prisma.registration.findMany({
      select: {
        mode: true,
        status: true,
        stage1PaidAmount: true,
        stage2PaidAmount: true,
        createdAt: true,
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
    }),
  ]);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  let totalStage1Revenue = 0;
  let totalStage2Revenue = 0;
  let onlineRevenue = 0;
  let offlineRevenue = 0;
  let onlineCount = 0;
  let offlineCount = 0;
  let todayCount = 0;
  let stuckAtRegisteredCount = 0;

  for (const r of allForStats) {
    totalStage1Revenue += r.stage1PaidAmount;
    totalStage2Revenue += r.stage2PaidAmount;
    const totalR = r.stage1PaidAmount + r.stage2PaidAmount;
    if (r.mode === "ONLINE") {
      onlineRevenue += totalR;
      onlineCount += 1;
    } else {
      offlineRevenue += totalR;
      offlineCount += 1;
    }
    if (r.createdAt >= startOfToday) todayCount += 1;
    if (r.status === "REGISTERED" || r.status === "FEE_PENDING") {
      stuckAtRegisteredCount += 1;
    }
  }

  const items = registrations.map((r) => {
    const totalPaid = r.stage1PaidAmount + r.stage2PaidAmount;
    const outstandingAmount =
      r.stage2PaidAmount > 0 || r.status === "REFUNDED"
        ? 0
        : computeStage2AmountRupees(r.mode, r.stage1PaidAmount, config);

    return {
      ...r,
      totalPaid,
      outstandingAmount,
    };
  });

  return NextResponse.json({
    stats: {
      totalRegistrations: allForStats.length,
      todayCount,
      totalRevenue: totalStage1Revenue + totalStage2Revenue,
      totalStage1Revenue,
      totalStage2Revenue,
      onlineRevenue,
      offlineRevenue,
      onlineCount,
      offlineCount,
      stuckAtRegisteredCount,
    },
    registrations: items,
    recentAudit,
  });
}
