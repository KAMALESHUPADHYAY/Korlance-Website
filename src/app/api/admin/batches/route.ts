import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { adminBatchSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid batch fields." }, { status: 400 });
  }

  const batch = await prisma.batch.create({ data: parsed.data });
  await prisma.auditLog.create({
    data: {
      actor: `ADMIN (${session.email})`,
      action: "BATCH_CREATED",
      details: `Created batch: ${batch.name} (${batch.startDate})`,
      ipAddress: getClientIp(req),
    },
  });

  return NextResponse.json({ batch });
}

export async function PATCH(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { id?: string; isActive?: boolean } | null;
  if (!body?.id || typeof body.isActive !== "boolean") {
    return NextResponse.json({ error: "Batch id and isActive boolean required." }, { status: 400 });
  }

  const batch = await prisma.batch.update({
    where: { id: body.id },
    data: { isActive: body.isActive },
  });

  return NextResponse.json({ batch });
}
