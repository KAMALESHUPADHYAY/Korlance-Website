import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  sendEnrolmentConfirmedEmail,
  sendFeePaymentLinkEmail,
  sendRegistrationConfirmedEmail,
} from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { type?: string };

  const registration = await prisma.registration.findUnique({
    where: { id },
    include: {
      payments: {
        where: { status: "CAPTURED" },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!registration) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }

  let sent = false;
  let templateSent = "FEE_PAYMENT_LINK";

  if (body.type === "ENROLMENT" && registration.stage2PaidAmount > 0) {
    sent = await sendEnrolmentConfirmedEmail(registration, registration.payments);
    templateSent = "ENROLMENT_CONFIRMED";
  } else if (body.type === "REGISTRATION" && registration.payments[0]) {
    sent = await sendRegistrationConfirmedEmail(registration, registration.payments[0]);
    templateSent = "REGISTRATION_CONFIRMED";
  } else {
    sent = await sendFeePaymentLinkEmail(registration);
  }

  await prisma.auditLog.create({
    data: {
      registrationId: id,
      actor: `ADMIN (${session.email})`,
      action: "ADMIN_RESEND_EMAIL",
      details: `Resent ${templateSent} email to ${registration.email}: ${sent ? "SENT" : "FAILED"}`,
      ipAddress: getClientIp(req),
    },
  });

  if (!sent) {
    return NextResponse.json(
      { error: "Email delivery failed. Check RESEND_API_KEY / SMTP settings and Email Logs." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, message: "Email sent successfully." });
}
