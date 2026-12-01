import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { KORLANCE_CONTACT } from "@/lib/constants";
import { KorlanceLogo } from "./KorlanceLogo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-[#0b1633] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <KorlanceLogo size={40} lightText subtitle="3-Month Training & Internship" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              Industry-focused 3-month training and real Month 3 internship across 16 domains,
              with a performance-based stipend of up to ₹20,000-₹25,000 per month.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Stipend is not guaranteed and depends on performance evaluation.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/register" className="hover:text-white transition">
                  Register & Book Seat
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white transition">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Contact Centre
            </h3>
            <ul className="mt-3 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <a href={`tel:${KORLANCE_CONTACT.phone}`} className="hover:text-white">
                  +91 {KORLANCE_CONTACT.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <a href={`mailto:${KORLANCE_CONTACT.email}`} className="hover:text-white">
                  {KORLANCE_CONTACT.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <span className="text-xs leading-relaxed text-slate-300">
                  {KORLANCE_CONTACT.address}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Korlance. All rights reserved.</p>
          <p className="font-semibold text-indigo-300">{KORLANCE_CONTACT.developerCredit}</p>
        </div>
      </div>
    </footer>
  );
}
