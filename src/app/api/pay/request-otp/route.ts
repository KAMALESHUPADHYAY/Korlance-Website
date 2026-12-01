import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendOtpEmail } from "@/lib/email";
import { getClientIp, verifyCsrfOrigin, verifyTurnstileToken } from "@/lib/security";
import { otpRequestSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const body = await req.json().catch(() => null);
    const parsed = otpRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid Registration ID or email." }, { status: 400 });
    }

    const { registrationCode, email, turnstileToken } = parsed.data;
    const rl = await checkRateLimit({
      key: `otp-req:${ip}:${registrationCode}`,
      limit: 5,
      windowSeconds: 600,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many OTP requests. Please wait a few minutes." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const turnstile = await verifyTurnstileToken(turnstileToken, ip);
    if (!turnstile.success) {
      return NextResponse.json({ error: turnstile.error }, { status: 400 });
    }

    const registration = await prisma.registration.findUnique({
      where: { registrationCode },
    });

    if (!registration || registration.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { error: "Registration ID and Gmail address do not match our records." },
        { status: 404 }
      );
    }

    if (registration.stage1PaidAmount <= 0) {
      return NextResponse.json(
        { error: "Stage 1 registration payment is not verified yet." },
        { status: 400 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.emailOtp.create({
      data: {
        registrationId: registration.id,
        email: registration.email,
        otpHash,
        expiresAt,
      },
    });

    const sent = await sendOtpEmail(
      registration.email,
      otp,
      registration.id,
      "Stage 2 Program Fee Access"
    );

    if (!sent) {
      return NextResponse.json(
        { error: "Unable to send OTP email right now. Please contact Korlance support." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "A 6-digit OTP has been sent to your registered Gmail address.",
    });
  } catch (err) {
    console.error("OTP request error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Unable to send OTP." }, { status: 500 });
  }
}
