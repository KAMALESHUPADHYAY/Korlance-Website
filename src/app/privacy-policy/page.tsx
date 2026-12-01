import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KORLANCE_CONTACT } from "@/lib/constants";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 space-y-6">
          <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
          <p className="text-sm text-slate-600">
            Korlance respects your privacy and protects your personal information in accordance with applicable Indian data protection standards.
          </p>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              We collect only the information you provide on our registration form: name, Gmail address, mobile number, state/city, college/organisation, qualification, graduation year, selected domain, mode, and batch preference.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">2. Payment Security</h2>
            <p>
              All payments are processed securely through Razorpay. Korlance never collects or stores your UPI PIN, VPA credentials, debit/credit card numbers, CVV, or banking passwords. We store only Razorpay Order IDs, Payment IDs, payment status, and payment method category for receipt generation and support.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">3. Access Protection &amp; OTP</h2>
            <p>
              Access to your Stage 2 payment page and downloadable receipts is protected by Gmail One-Time Password (OTP) verification. Public certificate verification pages display only your name, domain, mode, and program dates.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="text-lg font-bold text-slate-900">4. Contact</h2>
            <p>
              For privacy requests or data updates, contact {KORLANCE_CONTACT.email} or +91 {KORLANCE_CONTACT.phone}.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
