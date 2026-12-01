import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { maskEmail } from "@/lib/sanitize";
import { getClientIp } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit({
    key: `pay-status:${ip}`,
    limit: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many status checks." }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const regCode = searchParams.get("reg")?.trim() || "";
  const orderId = searchParams.get("order")?.trim() || "";

  if (!regCode || !orderId) {
    return NextResponse.json({ error: "Missing registration or order reference." }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: orderId },
    include: { registration: true },
  });

  if (!payment || payment.registration.registrationCode !== regCode) {
    return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
  }

  const reg = payment.registration;
  const firstName = reg.fullName.split(" ")[0] || "Learner";

  return NextResponse.json({
    registrationCode: reg.registrationCode,
    firstName,
    maskedEmail: maskEmail(reg.email),
    domain: reg.domain,
    mode: reg.mode,
    preferredBatch: reg.preferredBatch,
    registrationStatus: reg.status,
    stage: payment.stage,
    paymentStatus: payment.status,
    amountInRupees: payment.amountInRupees,
    razorpayPaymentId: payment.razorpayPaymentId,
    failureReason: payment.failureReason,
    stage1PaidAmount: reg.stage1PaidAmount,
    stage2PaidAmount: reg.stage2PaidAmount,
    receiptReady: reg.stage2PaidAmount > 0 && ["ENROLLED", "TRAINING", "INTERNSHIP", "COMPLETED"].includes(reg.status),
  });
}
