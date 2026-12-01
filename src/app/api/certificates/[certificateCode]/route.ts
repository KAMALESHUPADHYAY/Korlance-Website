import { NextResponse } from "next/server";
import { generateCertificatePdfBuffer } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ certificateCode: string }> }
) {
  const { certificateCode } = await context.params;
  const cert = await prisma.certificate.findUnique({
    where: { certificateCode },
  });

  if (!cert) {
    return NextResponse.json({ error: "Certificate not found." }, { status: 404 });
  }

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "") ||
    "https://korlance.vercel.app";

  const pdf = await generateCertificatePdfBuffer(cert, appUrl);

  return new NextResponse(new Uint8Array(pdf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Korlance-${cert.certificateCode}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
