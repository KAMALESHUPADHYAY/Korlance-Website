"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";
import { KORLANCE_DOMAINS } from "@/lib/constants";

const CATEGORIES = ["All", "Data & AI", "Software", "Security & Cloud", "Core & Hardware", "Design", "Business & Growth"];

export function DomainsSection({
  onlineFee,
  offlineFee,
}: {
  onlineFee: number;
  offlineFee: number;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered =
    selectedCategory === "All"
      ? KORLANCE_DOMAINS
      : KORLANCE_DOMAINS.filter((d) => d.category === selectedCategory);

  return (
    <section id="domains" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" /> 16 Industry Tracks • Same Fee For All Domains
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Choose Your Career Domain
          </h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Same transparent fee across every domain: Online ₹{onlineFee.toLocaleString("en-IN")} | Offline ₹{offlineFee.toLocaleString("en-IN")}.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              selectedCategory === cat
                ? "korlance-gradient text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((domain) => (
          <div
            key={domain.name}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <span className="inline-block rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                {domain.category}
              </span>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">{domain.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{domain.tagline}</p>
            </div>

            <Link
              href={`/register?domain=${encodeURIComponent(domain.name)}`}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 group-hover:text-purple-600"
            >
              Book Seat in {domain.name}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    q: "How does the 2-stage payment work?",
    a: "First, you book your seat in Stage 1 by paying a registration fee (₹500 or ₹1,000) via UPI, card, or netbanking on Razorpay. Once verified, you receive your Registration ID and a secure OTP-protected link to pay the Stage 2 Program Fee before your cohort starts.",
  },
  {
    q: "Can I pay via UPI (GPay, PhonePe, Paytm, BHIM)?",
    a: "Yes! Both Stage 1 and Stage 2 Razorpay checkouts support UPI intent, UPI QR codes, debit/credit cards, and netbanking in INR.",
  },
  {
    q: "What happens in Month 1-2 vs Month 3?",
    a: "Months 1 and 2 focus on structured, hands-on industry training and mini projects with mentor guidance. Month 3 is a real internship phase where you work on live project deliverables and undergo mentor performance evaluations.",
  },
  {
    q: "Is the stipend guaranteed?",
    a: "No. Stipend is not guaranteed and depends on performance evaluation. Qualifying Month 3 trainees can earn a performance-based stipend of up to ₹20,000-₹25,000 per month based on published evaluation criteria.",
  },
  {
    q: "Is the program fee different for different domains?",
    a: "No. Every one of our 16 domains shares the exact same fee structure: Online or Offline mode pricing.",
  },
  {
    q: "What certificates will I receive?",
    a: "Upon meeting training and internship completion milestones, you receive both a Training Completion Certificate and an Internship Certificate, each with a unique Certificate ID verifiable on Korlance's public verification portal.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
          Got Questions?
        </span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="mt-8 space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
              >
                <span className="font-bold text-slate-900">{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-indigo-600 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen ? (
                <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
