import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCertificateCode } from "@/lib/razorpay";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { adminCertificateCreateSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminCertificateCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid certificate details." }, { status: 400 });
  }

  const { registrationId, certificateType, startDate, endDate } = parsed.data;
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
  });
  if (!registration) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }

  const certificateCode = generateCertificateCode();
  const certificate = await prisma.certificate.create({
    data: {
      certificateCode,
      registrationId: registration.id,
      certificateType,
      studentName: registration.fullName,
      domain: registration.domain,
      mode: registration.mode,
      startDate,
      endDate,
    },
  });

  await prisma.auditLog.create({
    data: {
      registrationId: registration.id,
      actor: `ADMIN (${session.email})`,
      action: "CERTIFICATE_ISSUED",
      details: `Issued ${certificateType} certificate ${certificateCode}`,
      ipAddress: getClientIp(req),
    },
  });

  return NextResponse.json({ certificate });
}
