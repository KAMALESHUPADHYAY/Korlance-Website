import crypto from "crypto";
import Razorpay from "razorpay";
import type { ProgramConfig, ProgramMode } from "@prisma/client";

export function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    throw new Error("Razorpay API credentials are not configured.");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

export function getRazorpayPublicKeyId(): string {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  if (!keyId) {
    throw new Error("RAZORPAY_KEY_ID is not configured.");
  }
  return keyId;
}

export function validateRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret || !signature) return false;

  try {
    const expected = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export function computeProgramFeeRupees(mode: ProgramMode, config: ProgramConfig): number {
  return mode === "OFFLINE" ? config.offlineProgramFee : config.onlineProgramFee;
}

export function computeStage2AmountRupees(
  mode: ProgramMode,
  stage1PaidAmount: number,
  config: ProgramConfig
): number {
  const baseFee = computeProgramFeeRupees(mode, config);
  if (!config.adjustRegFeeAgainstProgramFee) {
    return baseFee;
  }
  return Math.max(0, baseFee - stage1PaidAmount);
}

export function generateRegistrationCode(): string {
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KOR-${year}-${token}`;
}

export function generateCertificateCode(): string {
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `KOR-CERT-${year}-${token}`;
}
