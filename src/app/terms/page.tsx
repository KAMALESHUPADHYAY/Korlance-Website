import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KORLANCE_CONTACT } from "@/lib/constants";
import { getSafePublicProgramData } from "@/lib/public-config";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const program = await getSafePublicProgramData();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 space-y-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Terms &amp; Conditions</h1>
          <p className="text-sm text-slate-600">
            These Terms &amp; Conditions govern enrolment in the{" "}
            <strong>{KORLANCE_CONTACT.programTitle}</strong> offered by Korlance.
          </p>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">1. Program Structure (3 Months)</h2>
            <p>
              Months 1 and 2 consist of structured technical training, mentor-led sessions, and mini projects. Month 3 consists of a live internship phase with real project deliverables and mentor evaluation.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">2. Two-Stage Fee Policy</h2>
            <p>
              Enrolment involves Stage 1 (Registration seat booking of ₹{program.regFeeOption1.toLocaleString("en-IN")} or ₹{program.regFeeOption2.toLocaleString("en-IN")}) and Stage 2 (Program fee of ₹{program.onlineProgramFee.toLocaleString("en-IN")} for Online or ₹{program.offlineProgramFee.toLocaleString("en-IN")} for Offline).{" "}
              {program.adjustRegFeeAgainstProgramFee
                ? "Under current configuration, Stage 1 registration fee is adjusted against Stage 2 program fee."
                : "Under current configuration, Stage 1 registration fee is separate from the Stage 2 program fee."}
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">
              3. Month 3 Internship &amp; Stipend Terms ({program.stipendMaxText})
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Eligibility:</strong> {program.stipendEligibility}
              </li>
              <li>
                <strong>Performance Criteria:</strong> {program.stipendCriteria}
              </li>
              <li>
                <strong>Who Pays:</strong> {program.stipendWhoPays}
              </li>
              <li>
                <strong>Payment Date:</strong> {program.stipendPaymentDate}
              </li>
            </ul>
            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 font-semibold text-amber-900">
              {program.stipendDisclaimer}
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">4. No Placement Guarantee</h2>
            <p>
              Korlance provides structured training, project mentoring, and certificates upon completion. Korlance does not make any job or placement promises.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">5. Governing Contact</h2>
            <p>
              Questions may be sent to {KORLANCE_CONTACT.email} or +91 {KORLANCE_CONTACT.phone}.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
