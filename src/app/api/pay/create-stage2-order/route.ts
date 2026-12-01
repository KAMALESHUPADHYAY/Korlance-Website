import { NextResponse } from "next/server";
import { getPayOtpSession } from "@/lib/auth";
import { getOrCreateProgramConfig, prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  computeStage2AmountRupees,
  getRazorpayClient,
  getRazorpayPublicKeyId,
} from "@/lib/razorpay";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { stage2OrderSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const body = await req.json().catch(() => null);
    const parsed = stage2OrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid Registration ID." }, { status: 400 });
    }

    const { registrationCode } = parsed.data;
    const session = await getPayOtpSession(registrationCode);
    if (!session) {
      return NextResponse.json(
        { error: "OTP verification required before paying Stage 2 fee." },
        { status: 401 }
      );
    }

    const rl = await checkRateLimit({
      key: `stage2-order:${ip}:${registrationCode}`,
      limit: 6,
      windowSeconds: 600,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const registration = await prisma.registration.findUnique({
      where: { registrationCode },
    });

    if (!registration || registration.email.toLowerCase() !== session.email.toLowerCase()) {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }

    if (registration.stage1PaidAmount <= 0) {
      return NextResponse.json(
        { error: "Stage 1 registration must be verified before paying Stage 2." },
        { status: 400 }
      );
    }

    if (
      registration.stage2PaidAmount > 0 ||
      !["REGISTERED", "FEE_PENDING"].includes(registration.status)
    ) {
      return NextResponse.json(
        { error: "Stage 2 program fee has already been paid or is locked for this status." },
        { status: 409 }
      );
    }

    const config = await getOrCreateProgramConfig();
    const amountInRupees = computeStage2AmountRupees(
      registration.mode,
      registration.stage1PaidAmount,
      config
    );

    if (amountInRupees < 1) {
      return NextResponse.json(
        { error: "Calculated Stage 2 amount is invalid. Contact Korlance admin." },
        { status: 400 }
      );
    }

    const amountInPaise = amountInRupees * 100;
    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `${registration.registrationCode}-S2-${Date.now().toString().slice(-5)}`,
      notes: {
        registrationId: registration.id,
        registrationCode: registration.registrationCode,
        stage: "STAGE_2_PROGRAM_FEE",
        domain: registration.domain,
        mode: registration.mode,
      },
    });

    await prisma.$transaction([
      prisma.payment.create({
        data: {
          registrationId: registration.id,
          stage: "STAGE_2_PROGRAM_FEE",
          amountInRupees,
          amountInPaise,
          currency: "INR",
          razorpayOrderId: order.id,
          status: "CREATED",
        },
      }),
      prisma.registration.update({
        where: { id: registration.id },
        data: { status: "FEE_PENDING" },
      }),
      prisma.auditLog.create({
        data: {
          registrationId: registration.id,
          actor: "STUDENT",
          action: "STAGE_2_ORDER_CREATED",
          details: `Stage 2 order ${order.id} created for INR ${amountInRupees}`,
          ipAddress: ip,
        },
      }),
    ]);

    return NextResponse.json({
      registrationCode: registration.registrationCode,
      orderId: order.id,
      amountPaise: amountInPaise,
      currency: "INR",
      keyId: getRazorpayPublicKeyId(),
      prefill: {
        name: registration.fullName,
        email: registration.email,
        contact: `+91${registration.mobile}`,
      },
    });
  } catch (err) {
    console.error("Stage 2 order error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Unable to create Stage 2 payment order." },
      { status: 500 }
    );
  }
}
