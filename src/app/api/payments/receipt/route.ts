import { NextResponse } from "next/server";
import { getAdminSession, getPayOtpSession } from "@/lib/auth";
import { generateReceiptPdfBuffer } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const regCode = searchParams.get("reg")?.trim() || "";
  const orderId = searchParams.get("order")?.trim() || "";

  if (!regCode) {
    return NextResponse.json({ error: "Missing registration code." }, { status: 400 });
  }

  const registration = await prisma.registration.findUnique({
    where: { registrationCode: regCode },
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

  const [adminSession, otpSession] = await Promise.all([
    getAdminSession(),
    getPayOtpSession(regCode),
  ]);

  const matchingOrder = orderId
    ? registration.payments.some((p) => p.razorpayOrderId === orderId)
    : false;

  if (!adminSession && !otpSession && !matchingOrder) {
    return NextResponse.json(
      { error: "Verification required to download receipt." },
      { status: 401 }
    );
  }

  if (registration.payments.length === 0) {
    return NextResponse.json(
      { error: "No verified payments found for this registration." },
      { status: 400 }
    );
  }

  const pdfBuffer = await generateReceiptPdfBuffer(registration, registration.payments);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Korlance-Receipt-${registration.registrationCode}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
