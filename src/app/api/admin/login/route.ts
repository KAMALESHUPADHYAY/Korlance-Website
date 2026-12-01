import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminCredentials,
} from "@/lib/auth";
import { sendEmailWithRetry } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { adminLoginSchema } from "@/lib/validation";

const adminOtpMemory = new Map<string, { codeHash: string; expiresAt: number }>();

export async function POST(req: Request) {
  try {
    if (!verifyCsrfOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rl = await checkRateLimit({
      key: `admin-login:${ip}`,
      limit: 10,
      windowSeconds: 900,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait 15 minutes." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials format." }, { status: 400 });
    }

    const { email, password, otp } = parsed.data;
    const valid = await verifyAdminCredentials(email, password);
    if (!valid) {
      await prisma.auditLog
        .create({
          data: {
            actor: "ADMIN_LOGIN",
            action: "ADMIN_LOGIN_FAILED",
            details: `Failed login attempt for ${email}`,
            ipAddress: ip,
          },
        })
        .catch(() => {});
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const otpRequired = process.env.ADMIN_OTP_REQUIRED === "true";
    if (otpRequired) {
      const existingOtp = adminOtpMemory.get(email);
      if (!otp) {
        const code = String(crypto.randomInt(100000, 999999));
        const codeHash = crypto.createHash("sha256").update(code).digest("hex");
        adminOtpMemory.set(email, { codeHash, expiresAt: Date.now() + 10 * 60 * 1000 });

        await sendEmailWithRetry({
          to: email,
          subject: `[Korlance Admin] Login OTP: ${code}`,
          html: `<p>Your Korlance Admin login OTP is <strong>${code}</strong>. Valid for 10 minutes.</p>`,
          template: "OTP_VERIFICATION",
        });

        return NextResponse.json({ otpRequired: true, message: "OTP sent to admin email." });
      }

      if (!existingOtp || existingOtp.expiresAt < Date.now()) {
        return NextResponse.json({ error: "Admin OTP expired. Please retry." }, { status: 401 });
      }

      const providedHash = crypto.createHash("sha256").update(otp).digest("hex");
      if (providedHash !== existingOtp.codeHash) {
        return NextResponse.json({ error: "Invalid admin OTP." }, { status: 401 });
      }
      adminOtpMemory.delete(email);
    }

    const token = await createAdminSessionToken(email);
    await prisma.auditLog
      .create({
        data: {
          actor: "ADMIN",
          action: "ADMIN_LOGIN_SUCCESS",
          details: `Admin logged in (${email})`,
          ipAddress: ip,
        },
      })
      .catch(() => {});

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;
  } catch (err) {
    console.error("Admin login error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Authentication error." }, { status: 500 });
  }
}
