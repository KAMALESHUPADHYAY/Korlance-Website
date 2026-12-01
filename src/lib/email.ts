import { Resend } from "resend";
import nodemailer from "nodemailer";
import type { Payment, Registration } from "@prisma/client";
import { prisma } from "./prisma";
import { KORLANCE_CONTACT } from "./constants";
import { generateReceiptPdfBuffer } from "./pdf";

interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  template: string;
  registrationId?: string;
  attachments?: { filename: string; content: Buffer }[];
}

function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

async function deliverEmail(input: SendMailInput): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.EMAIL_FROM?.trim() || "Korlance <onboarding@resend.dev>";

  if (resendKey) {
    const resend = new Resend(resendKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: input.to,
      subject: input.subject,
      html: input.html,
      attachments: input.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
      })),
    });
    if (error) {
      throw new Error(error.message || "Resend delivery failed");
    }
    return;
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || "587");

  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: input.to,
      subject: input.subject,
      html: input.html,
      attachments: input.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
      })),
    });
    return;
  }

  throw new Error("No email provider configured (set RESEND_API_KEY or SMTP_* env vars).");
}

export async function sendEmailWithRetry(input: SendMailInput): Promise<boolean> {
  const maxAttempts = 3;
  let lastError = "";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await deliverEmail(input);
      await prisma.emailLog.create({
        data: {
          registrationId: input.registrationId ?? null,
          recipient: input.to,
          subject: input.subject,
          template: input.template,
          status: "SENT",
          attempts: attempt,
        },
      });
      if (input.registrationId && input.template !== "ADMIN_NOTIFICATION") {
        await prisma.registration.update({
          where: { id: input.registrationId },
          data: { emailFailed: false },
        });
      }
      return true;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Unknown email error";
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
      }
    }
  }

  await prisma.emailLog.create({
    data: {
      registrationId: input.registrationId ?? null,
      recipient: input.to,
      subject: input.subject,
      template: input.template,
      status: "FAILED",
      errorMessage: lastError.slice(0, 500),
      attempts: maxAttempts,
    },
  });

  if (input.registrationId && input.template !== "ADMIN_NOTIFICATION") {
    await prisma.registration.update({
      where: { id: input.registrationId },
      data: { emailFailed: true },
    });
  }

  return false;
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  const logoUrl = `${getAppBaseUrl()}/logo.png`;
  return `
    <div style="font-family:Inter,Arial,sans-serif;background:#f4f6fb;padding:24px;color:#0f172a;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:#ffffff;padding:18px 28px;border-bottom:1px solid #e2e8f0;">
          <img src="${logoUrl}" alt="Korlance" style="height:36px;width:auto;display:block;" />
        </div>
        <div style="background:linear-gradient(135deg,#2563eb,#7c3aed);padding:16px 28px;color:#ffffff;">
          <div style="font-size:15px;font-weight:700;letter-spacing:0.2px;">${title}</div>
        </div>
        <div style="padding:28px;line-height:1.6;font-size:14px;">
          ${bodyHtml}
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
          <p style="font-size:12px;color:#64748b;margin:0;">
            ${KORLANCE_CONTACT.address}<br/>
            Phone: ${KORLANCE_CONTACT.phone} | Email: ${KORLANCE_CONTACT.email}
          </p>
        </div>
      </div>
    </div>
  `;
}

export async function sendRegistrationConfirmedEmail(
  registration: Registration,
  stage1Payment: Payment
) {
  const payUrl = `${getAppBaseUrl()}/pay/${registration.registrationCode}`;
  const html = wrapEmailLayout(
    "Seat Booked - Stage 1 Registration Confirmed",
    `
      <p>Hi <strong>${registration.fullName}</strong>,</p>
      <p>Congratulations! Your Stage 1 registration for the <strong>Korlance 3-Month Training & Internship</strong> has been verified.</p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;">
        <div><strong>Registration ID:</strong> ${registration.registrationCode}</div>
        <div><strong>Domain:</strong> ${registration.domain}</div>
        <div><strong>Mode:</strong> ${registration.mode}</div>
        <div><strong>Preferred Batch:</strong> ${registration.preferredBatch}</div>
        <div><strong>Registration Amount Paid:</strong> INR ${stage1Payment.amountInRupees}</div>
        <div><strong>Razorpay Payment ID:</strong> ${stage1Payment.razorpayPaymentId ?? stage1Payment.razorpayOrderId}</div>
      </div>
      <p><strong>Next Step:</strong> Complete Stage 2 (Program Fee) securely using OTP verification on your Gmail:</p>
      <p style="margin:20px 0;">
        <a href="${payUrl}" style="display:inline-block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;">
          Complete Stage 2 Program Fee
        </a>
      </p>
      <p style="font-size:12px;color:#64748b;">Note: Month 1-2 covers training & mini projects; Month 3 covers live internship. Performance-based stipend is up to ₹20,000-₹25,000/month and is not guaranteed.</p>
    `
  );

  return sendEmailWithRetry({
    to: registration.email,
    subject: `[Korlance] Registration Confirmed (${registration.registrationCode})`,
    html,
    template: "REGISTRATION_CONFIRMED",
    registrationId: registration.id,
  });
}

export async function sendFeePaymentLinkEmail(registration: Registration) {
  const payUrl = `${getAppBaseUrl()}/pay/${registration.registrationCode}`;
  const html = wrapEmailLayout(
    "Program Fee Payment Link",
    `
      <p>Hi <strong>${registration.fullName}</strong>,</p>
      <p>Your seat for <strong>${registration.domain}</strong> (${registration.mode}) is booked under Registration ID <strong>${registration.registrationCode}</strong>.</p>
      <p>Use the secure link below (protected by Gmail OTP verification) to pay your Stage 2 Program Fee and complete enrolment:</p>
      <p style="margin:20px 0;">
        <a href="${payUrl}" style="display:inline-block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700;">
          Pay Program Fee Securely
        </a>
      </p>
    `
  );

  return sendEmailWithRetry({
    to: registration.email,
    subject: `[Korlance] Complete Program Fee Payment (${registration.registrationCode})`,
    html,
    template: "FEE_PAYMENT_LINK",
    registrationId: registration.id,
  });
}

export async function sendEnrolmentConfirmedEmail(
  registration: Registration,
  payments: Payment[]
) {
  const receiptPdf = await generateReceiptPdfBuffer(registration, payments);
  const captured = payments.filter((p) => p.status === "CAPTURED");
  const totalPaid = captured.reduce((acc, p) => acc + p.amountInRupees, 0);

  const paymentRows = captured
    .map(
      (p) =>
        `<li><strong>${p.stage === "STAGE_1_REGISTRATION" ? "Stage 1 Registration" : "Stage 2 Program Fee"}:</strong> INR ${p.amountInRupees} (Payment ID: <code>${p.razorpayPaymentId ?? p.razorpayOrderId}</code>)</li>`
    )
    .join("");

  const html = wrapEmailLayout(
    "Enrolment Confirmed - Welcome to Korlance!",
    `
      <p>Hi <strong>${registration.fullName}</strong>,</p>
      <p>You are officially <strong>ENROLLED</strong> in the Korlance 3-Month Training & Internship program!</p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin:16px 0;">
        <div><strong>Registration ID:</strong> ${registration.registrationCode}</div>
        <div><strong>Domain:</strong> ${registration.domain}</div>
        <div><strong>Mode:</strong> ${registration.mode}</div>
        <div><strong>Batch:</strong> ${registration.preferredBatch}</div>
        <div><strong>Total Verified Paid:</strong> INR ${totalPaid}</div>
      </div>
      <ul>${paymentRows}</ul>
      <p>Your official PDF payment receipt listing both transactions is attached to this email.</p>
    `
  );

  return sendEmailWithRetry({
    to: registration.email,
    subject: `[Korlance] Enrolment Confirmed & Receipt (${registration.registrationCode})`,
    html,
    template: "ENROLMENT_CONFIRMED",
    registrationId: registration.id,
    attachments: [
      {
        filename: `Korlance-Receipt-${registration.registrationCode}.pdf`,
        content: receiptPdf,
      },
    ],
  });
}

export async function sendOtpEmail(
  to: string,
  otp: string,
  registrationId?: string,
  contextLabel = "Stage 2 Program Fee Access"
) {
  const html = wrapEmailLayout(
    `Verification OTP - ${contextLabel}`,
    `
      <p>Use the 6-digit One-Time Password below to verify your email:</p>
      <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#4f46e5;background:#eef2ff;padding:14px 20px;border-radius:12px;display:inline-block;margin:12px 0;">
        ${otp}
      </div>
      <p style="font-size:13px;color:#475569;">This code expires in 10 minutes. Never share this OTP with anyone.</p>
    `
  );

  return sendEmailWithRetry({
    to,
    subject: `[Korlance] Your Verification OTP: ${otp}`,
    html,
    template: "OTP_VERIFICATION",
    registrationId,
  });
}

export async function sendAdminNotificationEmail(
  registration: Registration,
  stageLabel: string,
  payment: Payment
) {
  const html = wrapEmailLayout(
    `Admin Alert: ${stageLabel}`,
    `
      <p>A student payment has been verified via Razorpay webhook:</p>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <tr><td style="padding:6px 0;"><strong>Registration ID:</strong></td><td>${registration.registrationCode}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Name:</strong></td><td>${registration.fullName}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Email:</strong></td><td>${registration.email}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Mobile:</strong></td><td>${registration.mobile}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Location:</strong></td><td>${registration.city}, ${registration.state}</td></tr>
        <tr><td style="padding:6px 0;"><strong>College/Org:</strong></td><td>${registration.collegeOrOrg}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Qualification / Year:</strong></td><td>${registration.qualification} (${registration.graduationYear})</td></tr>
        <tr><td style="padding:6px 0;"><strong>Domain / Mode:</strong></td><td>${registration.domain} | ${registration.mode}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Batch:</strong></td><td>${registration.preferredBatch}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Current Status:</strong></td><td>${registration.status}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Payment Stage:</strong></td><td>${stageLabel}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Amount Paid:</strong></td><td>INR ${payment.amountInRupees}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Razorpay Order ID:</strong></td><td>${payment.razorpayOrderId}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Razorpay Payment ID:</strong></td><td>${payment.razorpayPaymentId ?? "N/A"}</td></tr>
        <tr><td style="padding:6px 0;"><strong>Method:</strong></td><td>${payment.method ?? "N/A"}</td></tr>
      </table>
    `
  );

  return sendEmailWithRetry({
    to: KORLANCE_CONTACT.email,
    subject: `[Korlance Admin] ${stageLabel} - ${registration.fullName} (${registration.registrationCode})`,
    html,
    template: "ADMIN_NOTIFICATION",
    registrationId: registration.id,
  });
}
