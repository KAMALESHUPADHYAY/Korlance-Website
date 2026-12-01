import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Certificate, Payment, Registration } from "@prisma/client";
import { KORLANCE_CONTACT } from "./constants";

export async function generateReceiptPdfBuffer(
  registration: Registration,
  payments: Payment[]
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.06, 0.09, 0.2);
  const indigo = rgb(0.31, 0.27, 0.9);
  const slate = rgb(0.35, 0.4, 0.48);
  const lightBg = rgb(0.96, 0.97, 1);

  // Header Banner
  page.drawRectangle({
    x: 0,
    y: 740,
    width: 595.28,
    height: 102,
    color: navy,
  });

  page.drawText("KORLANCE", {
    x: 44,
    y: 798,
    size: 22,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText("3-Month Training & Internship Program - Official Payment Receipt", {
    x: 44,
    y: 774,
    size: 11,
    font: fontRegular,
    color: rgb(0.8, 0.85, 0.98),
  });

  page.drawText(`Receipt Date: ${new Date().toLocaleDateString("en-IN")}`, {
    x: 410,
    y: 798,
    size: 10,
    font: fontRegular,
    color: rgb(0.85, 0.89, 1),
  });

  // Student Details Box
  page.drawRectangle({
    x: 44,
    y: 575,
    width: 507,
    height: 140,
    color: lightBg,
    borderColor: rgb(0.85, 0.88, 0.96),
    borderWidth: 1,
  });

  page.drawText("CANDIDATE & ENROLMENT SUMMARY", {
    x: 60,
    y: 693,
    size: 10,
    font: fontBold,
    color: indigo,
  });

  const leftRows = [
    `Registration ID: ${registration.registrationCode}`,
    `Full Name: ${registration.fullName}`,
    `Email: ${registration.email}`,
    `Mobile: +91 ${registration.mobile}`,
  ];
  const rightRows = [
    `Domain: ${registration.domain}`,
    `Mode: ${registration.mode}`,
    `Batch: ${registration.preferredBatch}`,
    `Status: ${registration.status}`,
  ];

  leftRows.forEach((line, idx) => {
    page.drawText(line, {
      x: 60,
      y: 668 - idx * 20,
      size: 10,
      font: fontRegular,
      color: navy,
    });
  });

  rightRows.forEach((line, idx) => {
    page.drawText(line, {
      x: 315,
      y: 668 - idx * 20,
      size: 10,
      font: fontRegular,
      color: navy,
    });
  });

  // Payment Breakdown Table
  page.drawText("VERIFIED PAYMENT TRANSACTIONS", {
    x: 44,
    y: 540,
    size: 11,
    font: fontBold,
    color: navy,
  });

  const captured = payments.filter((p) => p.status === "CAPTURED");
  let cursorY = 510;

  page.drawRectangle({
    x: 44,
    y: cursorY - 6,
    width: 507,
    height: 24,
    color: navy,
  });

  page.drawText("Stage", { x: 54, y: cursorY + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Payment ID", { x: 175, y: cursorY + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Method", { x: 335, y: cursorY + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Date", { x: 405, y: cursorY + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Amount", { x: 490, y: cursorY + 2, size: 9, font: fontBold, color: rgb(1, 1, 1) });

  cursorY -= 28;
  let totalRupees = 0;

  for (const pay of captured) {
    totalRupees += pay.amountInRupees;
    const stageLabel =
      pay.stage === "STAGE_1_REGISTRATION" ? "Stage 1: Registration" : "Stage 2: Program Fee";
    const payDate = (pay.paidAt ?? pay.updatedAt).toLocaleDateString("en-IN");

    page.drawRectangle({
      x: 44,
      y: cursorY - 8,
      width: 507,
      height: 26,
      borderColor: rgb(0.88, 0.9, 0.95),
      borderWidth: 0.8,
    });

    page.drawText(stageLabel, { x: 54, y: cursorY, size: 9, font: fontRegular, color: navy });
    page.drawText(pay.razorpayPaymentId ?? pay.razorpayOrderId, {
      x: 175,
      y: cursorY,
      size: 8.5,
      font: fontRegular,
      color: slate,
    });
    page.drawText((pay.method ?? "UPI/Online").toUpperCase(), {
      x: 335,
      y: cursorY,
      size: 8.5,
      font: fontRegular,
      color: slate,
    });
    page.drawText(payDate, { x: 405, y: cursorY, size: 8.5, font: fontRegular, color: slate });
    page.drawText(`INR ${pay.amountInRupees}`, {
      x: 486,
      y: cursorY,
      size: 9,
      font: fontBold,
      color: navy,
    });

    cursorY -= 30;
  }

  page.drawText(`Total Verified Amount Paid: INR ${totalRupees}`, {
    x: 330,
    y: cursorY - 12,
    size: 11,
    font: fontBold,
    color: indigo,
  });

  // Footer
  page.drawText(
    "Program Note: Month 1-2 covers structured training & mini projects; Month 3 covers live internship.",
    { x: 44, y: 120, size: 9, font: fontRegular, color: slate }
  );
  page.drawText(
    "Stipend is not guaranteed and depends on performance evaluation during Month 3.",
    { x: 44, y: 104, size: 9, font: fontRegular, color: slate }
  );
  page.drawText(
    `${KORLANCE_CONTACT.address} | Phone: ${KORLANCE_CONTACT.phone} | Email: ${KORLANCE_CONTACT.email}`,
    { x: 44, y: 65, size: 8.5, font: fontRegular, color: slate }
  );

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}

export async function generateCertificatePdfBuffer(
  certificate: Certificate,
  appUrl: string
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([841.89, 595.28]); // A4 Landscape
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.06, 0.09, 0.22);
  const indigo = rgb(0.31, 0.27, 0.9);
  const purple = rgb(0.49, 0.23, 0.93);
  const slate = rgb(0.35, 0.4, 0.48);

  // Outer Border
  page.drawRectangle({
    x: 24,
    y: 24,
    width: 793.89,
    height: 547.28,
    borderColor: navy,
    borderWidth: 3,
  });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: 773.89,
    height: 527.28,
    borderColor: indigo,
    borderWidth: 1,
  });

  page.drawText("KORLANCE", {
    x: 365,
    y: 505,
    size: 24,
    font: fontBold,
    color: indigo,
  });

  const certHeading =
    certificate.certificateType === "INTERNSHIP"
      ? "CERTIFICATE OF INTERNSHIP"
      : "CERTIFICATE OF TRAINING COMPLETION";

  page.drawText(certHeading, {
    x: 220,
    y: 455,
    size: 22,
    font: fontBold,
    color: navy,
  });

  page.drawText("This is proudly presented to", {
    x: 342,
    y: 405,
    size: 13,
    font: fontRegular,
    color: slate,
  });

  page.drawText(certificate.studentName, {
    x: Math.max(120, 420 - certificate.studentName.length * 7.5),
    y: 352,
    size: 28,
    font: fontBold,
    color: purple,
  });

  page.drawText(
    `for successfully completing the ${certificate.certificateType.toLowerCase()} phase in`,
    {
      x: 235,
      y: 305,
      size: 13,
      font: fontRegular,
      color: slate,
    }
  );

  page.drawText(`${certificate.domain} (${certificate.mode} Mode)`, {
    x: Math.max(140, 420 - `${certificate.domain} (${certificate.mode} Mode)`.length * 5.2),
    y: 270,
    size: 18,
    font: fontBold,
    color: navy,
  });

  page.drawText(`Program Duration: ${certificate.startDate} to ${certificate.endDate}`, {
    x: 275,
    y: 230,
    size: 12,
    font: fontRegular,
    color: slate,
  });

  page.drawText(`Certificate ID: ${certificate.certificateCode}`, {
    x: 64,
    y: 90,
    size: 10,
    font: fontBold,
    color: navy,
  });

  page.drawText(`Verify at: ${appUrl}/verify/${certificate.certificateCode}`, {
    x: 64,
    y: 72,
    size: 9.5,
    font: fontRegular,
    color: indigo,
  });

  page.drawText("Authorized Signatory", {
    x: 640,
    y: 90,
    size: 11,
    font: fontBold,
    color: navy,
  });
  page.drawText("Korlance Training & Internship Team", {
    x: 590,
    y: 72,
    size: 9.5,
    font: fontRegular,
    color: slate,
  });

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
