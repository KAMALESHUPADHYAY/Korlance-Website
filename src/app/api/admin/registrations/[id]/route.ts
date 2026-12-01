import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { adminRegistrationUpdateSchema } from "@/lib/validation";

export async function PATCH(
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
  const body = await req.json().catch(() => null);
  const parsed = adminRegistrationUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update fields." }, { status: 400 });
  }

  const existing = await prisma.registration.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }

  const { status, adminNotes, reason } = parsed.data;
  const updates: Record<string, unknown> = {};
  if (status !== undefined) updates.status = status;
  if (adminNotes !== undefined) updates.adminNotes = adminNotes;

  const updated = await prisma.registration.update({
    where: { id },
    data: updates,
  });

  await prisma.auditLog.create({
    data: {
      registrationId: id,
      actor: `ADMIN (${session.email})`,
      action: status ? "MANUAL_STATUS_CHANGE" : "ADMIN_NOTE_UPDATED",
      details: status
        ? `Changed status from ${existing.status} to ${status}. Reason: ${reason || "Admin update"}`
        : `Updated admin notes`,
      ipAddress: getClientIp(req),
    },
  });

  return NextResponse.json({ registration: updated });
}
