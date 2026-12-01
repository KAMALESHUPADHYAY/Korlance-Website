import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE_NAME = "korlance_admin_session";
export const PAY_OTP_COOKIE_NAME = "korlance_pay_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be configured with at least 16 characters.");
    }
    return new TextEncoder().encode("korlance-dev-only-fallback-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function createAdminSessionToken(email: string): Promise<string> {
  return new SignJWT({ email, role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getJwtSecret());
}

export async function verifyAdminSessionToken(
  token: string
): Promise<{ email: string; role: "ADMIN" } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (payload.role !== "ADMIN" || typeof payload.email !== "string") {
      return null;
    }
    return { email: payload.email, role: "ADMIN" };
  } catch {
    return null;
  }
}

export async function createPayOtpSessionToken(
  registrationCode: string,
  email: string
): Promise<string> {
  return new SignJWT({ registrationCode, email, purpose: "STAGE2_PAY" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getJwtSecret());
}

export async function verifyPayOtpSessionToken(
  token: string,
  expectedRegistrationCode: string
): Promise<{ registrationCode: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      payload.purpose !== "STAGE2_PAY" ||
      payload.registrationCode !== expectedRegistrationCode ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { registrationCode: payload.registrationCode, email: payload.email };
  } catch {
    return null;
  }
}
