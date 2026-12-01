import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAllBatches, getOrCreateProgramConfig, prisma } from "@/lib/prisma";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security";
import { adminConfigUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [config, batches] = await Promise.all([
    getOrCreateProgramConfig(),
    getAllBatches(),
  ]);

  return NextResponse.json({ config, batches });
}

export async function PATCH(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminConfigUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message || "Invalid config." }, { status: 400 });
  }

  const updated = await prisma.programConfig.upsert({
    where: { id: "default" },
    update: parsed.data,
    create: { id: "default", ...parsed.data },
  });

  await prisma.auditLog.create({
    data: {
      actor: `ADMIN (${session.email})`,
      action: "PROGRAM_CONFIG_UPDATED",
      details: `Updated pricing/stipend config (adjustRegFee=${updated.adjustRegFeeAgainstProgramFee}, online=${updated.onlineProgramFee}, offline=${updated.offlineProgramFee})`,
      ipAddress: getClientIp(req),
    },
  });

  return NextResponse.json({ config: updated });
}
