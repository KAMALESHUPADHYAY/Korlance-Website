import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  PAY_OTP_COOKIE_NAME,
  createAdminSessionToken,
  createPayOtpSessionToken,
  verifyAdminSessionToken,
  verifyPayOtpSessionToken,
} from "./session-token";

export {
  ADMIN_COOKIE_NAME,
  PAY_OTP_COOKIE_NAME,
  createAdminSessionToken,
  createPayOtpSessionToken,
  verifyAdminSessionToken,
  verifyPayOtpSessionToken,
};

export async function verifyAdminCredentials(email: string, password: string): Promise<boolean> {
  const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    return false;
  }

  if (email.trim().toLowerCase() !== expectedEmail) {
    return false;
  }

  if (
    expectedPassword.startsWith("$2a$") ||
    expectedPassword.startsWith("$2b$") ||
    expectedPassword.startsWith("$2y$")
  ) {
    return bcrypt.compare(password, expectedPassword);
  }

  const inputHash = crypto.createHash("sha256").update(password).digest();
  const expectedHash = crypto.createHash("sha256").update(expectedPassword).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

export async function getPayOtpSession(registrationCode: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(PAY_OTP_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyPayOtpSessionToken(token, registrationCode);
}
