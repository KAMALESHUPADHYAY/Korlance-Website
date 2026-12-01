import { Mail, MapPin, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { KORLANCE_CONTACT } from "@/lib/constants";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8faff]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            Reach Out To Us
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Contact Korlance</h1>
          <p className="mt-2 text-sm text-slate-600">
            Need help with registration, batch schedules, UPI payment confirmation, or our Bengaluru offline training centre? Connect with us directly.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <Phone className="h-6 w-6 text-indigo-600" />
              <h2 className="mt-3 font-bold text-slate-900">Phone</h2>
              <a
                href={`tel:${KORLANCE_CONTACT.phone}`}
                className="mt-1 block text-sm font-semibold text-indigo-600 hover:underline"
              >
                +91 {KORLANCE_CONTACT.phone}
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <Mail className="h-6 w-6 text-indigo-600" />
              <h2 className="mt-3 font-bold text-slate-900">Email</h2>
              <a
                href={`mailto:${KORLANCE_CONTACT.email}`}
                className="mt-1 block text-sm font-semibold text-indigo-600 hover:underline break-all"
              >
                {KORLANCE_CONTACT.email}
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <MapPin className="h-6 w-6 text-indigo-600" />
              <h2 className="mt-3 font-bold text-slate-900">Offline Centre</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {KORLANCE_CONTACT.address}
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
