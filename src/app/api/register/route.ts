import { NextResponse } from "next/server";
import { getActiveBatches, getOrCreateProgramConfig, prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  computeProgramFeeRupees,
  generateRegistrationCode,
  getRazorpayClient,
  getRazorpayPublicKeyId,
} from "@/lib/razorpay";
import { getClientIp, verifyCsrfOrigin, verifyTurnstileToken } from "@/lib/security";
import { registrationInputSchema } from "@/lib/validation";

const BLOCKED_DUPLICATE_STATUSES = new Set([
  "REGISTERED",
  "FEE_PENDING",
  "ENROLLED",
  "TRAINING",
  "INTERNSHIP",
  "COMPLETED",
]);

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rl = await checkRateLimit({
      key: `register:${ip}`,
      limit: 12,
      windowSeconds: 600,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = registrationInputSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Invalid form fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
    if (!turnstile.success) {
      return NextResponse.json({ error: turnstile.error }, { status: 400 });
    }

    const [config, activeBatches] = await Promise.all([
      getOrCreateProgramConfig(),
      getActiveBatches(),
    ]);

    const allowedRegAmounts = [config.regFeeOption1, config.regFeeOption2];
    if (!allowedRegAmounts.includes(data.regChoiceAmount)) {
      return NextResponse.json(
        { error: "Selected registration amount is not valid." },
        { status: 400 }
      );
    }

    const validBatch = activeBatches.find((b) => b.name === data.preferredBatch);
    if (!validBatch) {
      return NextResponse.json(
        { error: "Selected batch is no longer active. Please pick an available batch." },
        { status: 400 }
      );
    }

    const existing = await prisma.registration.findFirst({
      where: {
        email: data.email,
        domain: data.domain,
      },
      orderBy: { createdAt: "desc" },
    });

    if (existing && BLOCKED_DUPLICATE_STATUSES.has(existing.status)) {
      return NextResponse.json(
        {
          error:
            "You already have an active registration for this domain. Please check your confirmation email for your Registration ID and Stage 2 link.",
        },
        { status: 409 }
      );
    }

    const programFeeSnapshot = computeProgramFeeRupees(data.mode, config);
    const registrationCode =
      existing && (existing.status === "REGISTRATION_PENDING" || existing.status === "FAILED")
        ? existing.registrationCode
        : generateRegistrationCode();

    const registration =
      existing && (existing.status === "REGISTRATION_PENDING" || existing.status === "FAILED")
        ? await prisma.registration.update({
            where: { id: existing.id },
            data: {
              fullName: data.fullName,
              mobile: data.mobile,
              state: data.state,
              city: data.city,
              collegeOrOrg: data.collegeOrOrg,
              qualification: data.qualification,
              graduationYear: data.graduationYear,
              mode: data.mode,
              preferredBatch: data.preferredBatch,
              regChoiceAmount: data.regChoiceAmount,
              agreedLegal: true,
              agreedPerformanceTerms: true,
              programFeeSnapshot,
              status: "REGISTRATION_PENDING",
            },
          })
        : await prisma.registration.create({
            data: {
              registrationCode,
              fullName: data.fullName,
              email: data.email,
              mobile: data.mobile,
              state: data.state,
              city: data.city,
              collegeOrOrg: data.collegeOrOrg,
              qualification: data.qualification,
              graduationYear: data.graduationYear,
              domain: data.domain,
              mode: data.mode,
              preferredBatch: data.preferredBatch,
              regChoiceAmount: data.regChoiceAmount,
              agreedLegal: true,
              agreedPerformanceTerms: true,
              programFeeSnapshot,
              status: "REGISTRATION_PENDING",
            },
          });

    const amountInRupees = data.regChoiceAmount;
    const amountInPaise = amountInRupees * 100;

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `${registration.registrationCode}-S1-${Date.now().toString().slice(-5)}`,
      notes: {
        registrationId: registration.id,
        registrationCode: registration.registrationCode,
        stage: "STAGE_1_REGISTRATION",
        domain: registration.domain,
        mode: registration.mode,
      },
    });

    await prisma.payment.create({
      data: {
        registrationId: registration.id,
        stage: "STAGE_1_REGISTRATION",
        amountInRupees,
        amountInPaise,
        currency: "INR",
        razorpayOrderId: order.id,
        status: "CREATED",
      },
    });

    await prisma.auditLog.create({
      data: {
        registrationId: registration.id,
        actor: "STUDENT",
        action: "STAGE_1_ORDER_CREATED",
        details: `Order ${order.id} created for INR ${amountInRupees} (${registration.domain}, ${registration.mode})`,
        ipAddress: ip,
      },
    });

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
    console.error("Registration/order error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Unable to initiate registration payment right now. Please try again." },
      { status: 500 }
    );
  }
}
