import Link from "next/link";
import { Award, CheckCircle2, Download, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}) {
  const { certificateId } = await params;
  const code = decodeURIComponent(certificateId).trim();

  let cert = null;
  try {
    cert = await prisma.certificate.findUnique({
      where: { certificateCode: code },
      select: {
        certificateCode: true,
        certificateType: true,
        studentName: true,
        domain: true,
        mode: true,
        startDate: true,
        endDate: true,
        issuedAt: true,
      },
    });
  } catch {
    cert = null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        {cert ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  Verified Korlance Credential
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {cert.certificateType === "INTERNSHIP"
                    ? "Internship Certificate"
                    : "Training Completion Certificate"}
                </h1>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Certificate ID</span>
                <span className="font-mono font-bold text-indigo-700">{cert.certificateCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Recipient Name</span>
                <span className="font-bold text-slate-900">{cert.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Domain</span>
                <span className="font-bold text-slate-900">{cert.domain}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Dates</span>
                <span className="font-semibold text-slate-900">
                  {cert.startDate} to {cert.endDate}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`/api/certificates/${encodeURIComponent(cert.certificateCode)}`}
                className="korlance-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-white"
              >
                <Download className="h-4 w-4" /> Download Certificate PDF
              </a>
              <Link
                href="/"
                className="inline-flex items-center rounded-2xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700"
              >
                Korlance Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <ShieldAlert className="mx-auto h-12 w-12 text-rose-500" />
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
              Certificate Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              No verified Korlance certificate matched ID{" "}
              <span className="font-mono font-semibold">{code}</span>.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/"
                className="korlance-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white"
              >
                <Award className="h-4 w-4" /> Explore Korlance Program
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
