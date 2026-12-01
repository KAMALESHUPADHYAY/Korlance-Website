import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KORLANCE_CONTACT } from "@/lib/constants";

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 space-y-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Refund Policy</h1>
          <p className="text-sm text-slate-600">
            This Refund Policy applies to both Stage 1 (Registration / Seat Booking) and Stage 2 (Program Fee) payments made to Korlance via Razorpay.
          </p>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">
              1. Stage 1: Registration / Seat Booking Fee (₹500 / ₹1,000)
            </h2>
            <p>
              [RULE PLACEHOLDER: Specify whether the Stage 1 seat-booking fee is non-refundable or refundable within X days before batch allocation.]
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">
              2. Stage 2: Program Fee (Online / Offline)
            </h2>
            <p>
              [RULE PLACEHOLDER: Specify refund window before cohort start date, deductions/administrative fee if applicable, and policy once Month 1 sessions begin.]
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">3. Duplicate or Failed Payments</h2>
            <p>
              If an amount was debited due to a technical failure or duplicate transaction, verified refunds are initiated back to the original payment method (UPI / bank / card) within 5–7 business days.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">4. How to Request a Refund</h2>
            <p>
              Email {KORLANCE_CONTACT.email} with your Registration ID, registered Gmail, and Razorpay Payment ID, or call +91 {KORLANCE_CONTACT.phone}.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
