import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateRazorpayWebhookSignature } from "@/lib/razorpay";
import { getClientIp } from "@/lib/security";
import {
  sendAdminNotificationEmail,
  sendEnrolmentConfirmedEmail,
  sendRegistrationConfirmedEmail,
} from "@/lib/email";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        method?: string;
        status?: string;
        error_description?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        currency?: string;
      };
    };
  };
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit({
    key: `webhook:${ip}`,
    limit: 200,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let rawBody = "";
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const signature = req.headers.get("x-razorpay-signature");
  if (!validateRazorpayWebhookSignature(rawBody, signature)) {
    await prisma.auditLog
      .create({
        data: {
          actor: "WEBHOOK",
          action: "WEBHOOK_SIGNATURE_REJECTED",
          details: "Rejected Razorpay webhook with invalid signature.",
          ipAddress: ip,
        },
      })
      .catch(() => {});
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: RazorpayWebhookPayload;
  try {
    event = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = event.event || "unknown";
  const paymentEntity = event.payload?.payment?.entity;
  const orderEntity = event.payload?.order?.entity;
  const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
  const razorpayPaymentId = paymentEntity?.id;

  const headerEventId = req.headers.get("x-razorpay-event-id")?.trim();
  const eventId =
    headerEventId ||
    `${eventType}:${razorpayPaymentId || razorpayOrderId || "none"}`;

  try {
    const existingWebhook = await prisma.webhookEvent.findUnique({
      where: { eventId },
    });
    if (existingWebhook) {
      return NextResponse.json({ status: "already_processed" });
    }

    if (eventType === "payment.captured" || eventType === "order.paid") {
      if (!razorpayOrderId || !razorpayPaymentId) {
        await prisma.webhookEvent.create({
          data: { eventId, eventType },
        });
        return NextResponse.json({ status: "ignored_missing_ids" });
      }

      const result = await prisma.$transaction(async (tx) => {
        const dupCheck = await tx.webhookEvent.findUnique({ where: { eventId } });
        if (dupCheck) return { kind: "duplicate" as const };

        const paymentRecord = await tx.payment.findUnique({
          where: { razorpayOrderId },
          include: { registration: true },
        });

        if (!paymentRecord) {
          await tx.webhookEvent.create({
            data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
          });
          return { kind: "not_found" as const };
        }

        if (paymentRecord.status === "CAPTURED") {
          await tx.webhookEvent.create({
            data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
          });
          return { kind: "already_captured" as const };
        }

        const paidCurrency = (paymentEntity?.currency || "INR").toUpperCase();
        const paidAmount = Number(paymentEntity?.amount ?? orderEntity?.amount ?? 0);
        if (paidCurrency !== "INR" || paidAmount !== paymentRecord.amountInPaise) {
          await tx.webhookEvent.create({
            data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
          });
          await tx.auditLog.create({
            data: {
              registrationId: paymentRecord.registrationId,
              actor: "SYSTEM_WEBHOOK",
              action: "PAYMENT_AMOUNT_MISMATCH",
              details: `Expected ${paymentRecord.amountInPaise} INR paise, got ${paidAmount} ${paidCurrency}`,
              ipAddress: ip,
            },
          });
          return { kind: "mismatch" as const };
        }

        const reg = paymentRecord.registration;

        if (paymentRecord.stage === "STAGE_1_REGISTRATION") {
          if (reg.stage1PaidAmount > 0) {
            await tx.webhookEvent.create({
              data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
            });
            return { kind: "already_paid_stage" as const };
          }

          const updatedPayment = await tx.payment.update({
            where: { id: paymentRecord.id },
            data: {
              status: "CAPTURED",
              razorpayPaymentId,
              method: paymentEntity?.method || "upi",
              paidAt: new Date(),
            },
          });

          const updatedReg = await tx.registration.update({
            where: { id: reg.id },
            data: {
              status: "REGISTERED",
              stage1PaidAmount: paymentRecord.amountInRupees,
            },
          });

          await tx.webhookEvent.create({
            data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
          });
          await tx.auditLog.create({
            data: {
              registrationId: reg.id,
              actor: "SYSTEM_WEBHOOK",
              action: "STAGE_1_CAPTURED",
              details: `Verified Stage 1 payment ${razorpayPaymentId} (INR ${paymentRecord.amountInRupees})`,
              ipAddress: ip,
            },
          });

          return {
            kind: "stage1_success" as const,
            registration: updatedReg,
            payment: updatedPayment,
          };
        }

        // STAGE_2_PROGRAM_FEE
        if (reg.stage1PaidAmount <= 0 || reg.stage2PaidAmount > 0) {
          await tx.webhookEvent.create({
            data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
          });
          await tx.auditLog.create({
            data: {
              registrationId: reg.id,
              actor: "SYSTEM_WEBHOOK",
              action: "STAGE_2_GUARD_BLOCKED",
              details: `Blocked Stage 2 capture ${razorpayPaymentId} (stage1Paid=${reg.stage1PaidAmount}, stage2Paid=${reg.stage2PaidAmount})`,
              ipAddress: ip,
            },
          });
          return { kind: "stage2_guard_blocked" as const };
        }

        const updatedPayment = await tx.payment.update({
          where: { id: paymentRecord.id },
          data: {
            status: "CAPTURED",
            razorpayPaymentId,
            method: paymentEntity?.method || "upi",
            paidAt: new Date(),
          },
        });

        const updatedReg = await tx.registration.update({
          where: { id: reg.id },
          data: {
            status: "ENROLLED",
            stage2PaidAmount: paymentRecord.amountInRupees,
          },
        });

        const allPayments = await tx.payment.findMany({
          where: { registrationId: reg.id, status: "CAPTURED" },
          orderBy: { createdAt: "asc" },
        });

        await tx.webhookEvent.create({
          data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
        });
        await tx.auditLog.create({
          data: {
            registrationId: reg.id,
            actor: "SYSTEM_WEBHOOK",
            action: "STAGE_2_CAPTURED",
            details: `Verified Stage 2 payment ${razorpayPaymentId} (INR ${paymentRecord.amountInRupees}). Student ENROLLED.`,
            ipAddress: ip,
          },
        });

        return {
          kind: "stage2_success" as const,
          registration: updatedReg,
          payment: updatedPayment,
          allPayments,
        };
      });

      if (result.kind === "stage1_success") {
        await Promise.allSettled([
          sendRegistrationConfirmedEmail(result.registration, result.payment),
          sendAdminNotificationEmail(
            result.registration,
            "Stage 1 Registration Paid",
            result.payment
          ),
        ]);
      } else if (result.kind === "stage2_success") {
        await Promise.allSettled([
          sendEnrolmentConfirmedEmail(result.registration, result.allPayments),
          sendAdminNotificationEmail(
            result.registration,
            "Stage 2 Program Fee Paid (ENROLLED)",
            result.payment
          ),
        ]);
      }

      return NextResponse.json({ status: "ok", result: result.kind });
    }

    if (eventType === "payment.failed" && razorpayOrderId) {
      await prisma.$transaction(async (tx) => {
        const paymentRecord = await tx.payment.findUnique({
          where: { razorpayOrderId },
          include: { registration: true },
        });
        if (paymentRecord && paymentRecord.status === "CREATED") {
          await tx.payment.update({
            where: { id: paymentRecord.id },
            data: {
              status: "FAILED",
              razorpayPaymentId: razorpayPaymentId || null,
              failureReason: paymentEntity?.error_description?.slice(0, 300) || "Payment failed",
            },
          });

          if (
            paymentRecord.stage === "STAGE_1_REGISTRATION" &&
            paymentRecord.registration.status === "REGISTRATION_PENDING"
          ) {
            await tx.registration.update({
              where: { id: paymentRecord.registrationId },
              data: { status: "FAILED" },
            });
          } else if (
            paymentRecord.stage === "STAGE_2_PROGRAM_FEE" &&
            paymentRecord.registration.status === "FEE_PENDING"
          ) {
            await tx.registration.update({
              where: { id: paymentRecord.registrationId },
              data: { status: "REGISTERED" },
            });
          }

          await tx.auditLog.create({
            data: {
              registrationId: paymentRecord.registrationId,
              actor: "SYSTEM_WEBHOOK",
              action: "PAYMENT_FAILED",
              details: `Payment failed for order ${razorpayOrderId}: ${paymentEntity?.error_description || "Unknown reason"}`,
              ipAddress: ip,
            },
          });
        }

        await tx.webhookEvent.create({
          data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
        });
      });

      return NextResponse.json({ status: "ok", result: "failed_recorded" });
    }

    await prisma.webhookEvent.create({
      data: { eventId, eventType, razorpayOrderId, razorpayPaymentId },
    });

    return NextResponse.json({ status: "ignored_event" });
  } catch (err) {
    console.error("Webhook processing error:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Webhook processing error" }, { status: 500 });
  }
}
