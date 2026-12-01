import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createPayOtpSessionToken, PAY_OTP_COOKIE_NAME } from "@/lib/auth";
import { getOrCreateProgramConfig, prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { computeProgramFeeRupees, computeStage2AmountRupees } from "@/lib/razorpay";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { otpVerifySchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const body = await req.json().catch(() => null);
    const parsed = otpVerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid 6-digit OTP." }, { status: 400 });
    }

    const { registrationCode, email, otp } = parsed.data;
    const rl = await checkRateLimit({
      key: `otp-verify:${ip}:${registrationCode}`,
      limit: 10,
      windowSeconds: 600,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts. Please try later." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const registration = await prisma.registration.findUnique({
      where: { registrationCode },
      include: {
        payments: {
          where: { status: "CAPTURED" },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!registration || registration.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json({ error: "Invalid OTP or registration details." }, { status: 401 });
    }

    const latestOtp = await prisma.emailOtp.findFirst({
      where: {
        registrationId: registration.id,
        email: registration.email,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!latestOtp || latestOtp.attempts >= 5) {
      return NextResponse.json(
        { error: "OTP expired or maximum attempts reached. Request a new OTP." },
        { status: 401 }
      );
    }

    const matches = await bcrypt.compare(otp, latestOtp.otpHash);
    if (!matches) {
      await prisma.emailOtp.update({
        where: { id: latestOtp.id },
        data: { attempts: { increment: 1 } },
      });
      return NextResponse.json({ error: "Incorrect OTP. Please try again." }, { status: 401 });
    }

    await prisma.emailOtp.update({
      where: { id: latestOtp.id },
      data: { usedAt: new Date() },
    });

    const config = await getOrCreateProgramConfig();
    const baseProgramFee = computeProgramFeeRupees(registration.mode, config);
    const stage2Due = computeStage2AmountRupees(
      registration.mode,
      registration.stage1PaidAmount,
      config
    );

    const token = await createPayOtpSessionToken(registrationCode, registration.email);

    const response = NextResponse.json({
      verified: true,
      registration: {
        registrationCode: registration.registrationCode,
        fullName: registration.fullName,
        email: registration.email,
        domain: registration.domain,
        mode: registration.mode,
        preferredBatch: registration.preferredBatch,
        status: registration.status,
        stage1PaidAmount: registration.stage1PaidAmount,
        stage2PaidAmount: registration.stage2PaidAmount,
        baseProgramFee,
        adjustRegFeeAgainstProgramFee: config.adjustRegFeeAgainstProgramFee,
        stage2Due,
        payments: registration.payments.map((p) => ({
          stage: p.stage,
          amountInRupees: p.amountInRupees,
          razorpayPaymentId: p.razorpayPaymentId,
          paidAt: p.paidAt,
        })),
      },
    });

    response.cookies.set(PAY_OTP_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 30,
    });

    return response;
  } catch (err) {
    console.error("OTP verify error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Unable to verify OTP." }, { status: 500 });
  }
}
