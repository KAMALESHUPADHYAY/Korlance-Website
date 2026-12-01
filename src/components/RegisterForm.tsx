"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DOMAIN_NAMES,
  INDIAN_STATES,
  INDIAN_STATES_CITIES,
  QUALIFICATIONS,
} from "@/lib/constants";
import type { PublicProgramData } from "@/lib/public-config";
import { openRazorpayCheckout } from "@/lib/razorpay-client";
import { TurnstileWidget } from "./TurnstileWidget";

const GRADUATION_YEARS = [
  "2023",
  "2024",
  "2025",
  "2026",
  "2027",
  "2028",
  "2029",
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Graduated",
];

export function RegisterForm({
  program,
  initialDomain,
}: {
  program: PublicProgramData;
  initialDomain?: string;
}) {
  const router = useRouter();
  const validInitialDomain = DOMAIN_NAMES.includes(initialDomain || "")
    ? (initialDomain as string)
    : DOMAIN_NAMES[0];

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [state, setState] = useState("Karnataka");
  const [city, setCity] = useState("Bengaluru");
  const [collegeOrOrg, setCollegeOrOrg] = useState("");
  const [qualification, setQualification] = useState<(typeof QUALIFICATIONS)[number]>("B.Tech");
  const [graduationYear, setGraduationYear] = useState("2026");
  const [domain, setDomain] = useState(validInitialDomain);
  const [mode, setMode] = useState<"ONLINE" | "OFFLINE">("ONLINE");
  const [preferredBatch, setPreferredBatch] = useState(
    program.batches[0]?.name || "June 2026 Batch (Morning)"
  );
  const [regChoiceAmount, setRegChoiceAmount] = useState<number>(program.regFeeOption1);
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [agreedPerformanceTerms, setAgreedPerformanceTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cityOptions = useMemo(
    () => INDIAN_STATES_CITIES[state] || ["Other"],
    [state]
  );

  const stage2BaseFee =
    mode === "OFFLINE" ? program.offlineProgramFee : program.onlineProgramFee;
  const stage2Projected = program.adjustRegFeeAgainstProgramFee
    ? Math.max(0, stage2BaseFee - regChoiceAmount)
    : stage2BaseFee;

  const handleStateChange = (nextState: string) => {
    setState(nextState);
    const nextCities = INDIAN_STATES_CITIES[nextState] || ["Other"];
    setCity(nextCities[0] || "Other");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(email.trim())) {
      setError("Please enter a valid @gmail.com address.");
      return;
    }

    const cleanMobile = mobile.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError("Enter a valid 10-digit Indian mobile number starting with 6-9.");
      return;
    }

    if (!agreedLegal || !agreedPerformanceTerms) {
      setError("Please accept both required confirmation checkboxes before proceeding.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          mobile: cleanMobile,
          state,
          city,
          collegeOrOrg,
          qualification,
          graduationYear,
          domain,
          mode,
          preferredBatch,
          regChoiceAmount,
          agreedLegal,
          agreedPerformanceTerms,
          turnstileToken,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed. Please review your details.");
        setSubmitting(false);
        return;
      }

      await openRazorpayCheckout(
        data,
        `Stage 1 Registration (${domain} - ${mode})`,
        (statusUrl) => {
          router.push(statusUrl);
        },
        (msg) => {
          setSubmitting(false);
          if (msg) setError(msg);
        }
      );
    } catch {
      setError("Network error while creating payment order. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-indigo-50 px-4 py-3 text-xs font-bold text-indigo-800">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-purple-600" />
            You are one step closer to your career.
          </span>
          <span>Stage 1 of 2 • Seat Booking</span>
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {error}
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-bold text-slate-800">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full legal name"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">
              Gmail Address * <span className="text-xs font-normal text-slate-500">(@gmail.com only)</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@gmail.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">
              Mobile Number * <span className="text-xs font-normal text-slate-500">(10-digit Indian)</span>
            </label>
            <div className="mt-1.5 flex">
              <span className="inline-flex items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-slate-600">
                +91
              </span>
              <input
                type="tel"
                required
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="w-full rounded-r-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">State *</label>
            <select
              value={state}
              onChange={(e) => handleStateChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">City *</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-bold text-slate-800">
              College / Organisation *
            </label>
            <input
              type="text"
              required
              value={collegeOrOrg}
              onChange={(e) => setCollegeOrOrg(e.target.value)}
              placeholder="e.g., RV College of Engineering / Working Professional"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">
              Highest Qualification *
            </label>
            <select
              value={qualification}
              onChange={(e) =>
                setQualification(e.target.value as (typeof QUALIFICATIONS)[number])
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {QUALIFICATIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">
              Year of Study / Graduation Year *
            </label>
            <select
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {GRADUATION_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">Domain *</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {DOMAIN_NAMES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-800">Preferred Batch *</label>
            <select
              value={preferredBatch}
              onChange={(e) => setPreferredBatch(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {program.batches.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.startDate})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-bold text-slate-800">Training Mode *</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {(["ONLINE", "OFFLINE"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    mode === m
                      ? "border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-sm font-extrabold text-slate-900">
                    {m === "ONLINE" ? "Online Mode" : "Offline (Bengaluru)"}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    Program Fee: ₹
                    {(m === "ONLINE"
                      ? program.onlineProgramFee
                      : program.offlineProgramFee
                    ).toLocaleString("en-IN")}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-bold text-slate-800">
              Stage 1 Registration Amount (Seat Booking) *
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {[program.regFeeOption1, program.regFeeOption2].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setRegChoiceAmount(amt)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    regChoiceAmount === amt
                      ? "border-purple-600 bg-purple-50/70 ring-2 ring-purple-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="text-lg font-extrabold text-slate-900">
                    ₹{amt.toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-slate-600">Seat Booking Fee</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedLegal}
              onChange={(e) => setAgreedLegal(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>
              I agree to Korlance&apos;s{" "}
              <Link href="/terms" className="font-bold text-indigo-600 underline" target="_blank">
                Terms &amp; Conditions
              </Link>
              ,{" "}
              <Link
                href="/refund-policy"
                className="font-bold text-indigo-600 underline"
                target="_blank"
              >
                Refund Policy
              </Link>
              , and{" "}
              <Link
                href="/privacy-policy"
                className="font-bold text-indigo-600 underline"
                target="_blank"
              >
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={agreedPerformanceTerms}
              onChange={(e) => setAgreedPerformanceTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>
              I understand the internship is in Month 3 and the stipend is performance-based (not guaranteed and depends on performance evaluation).
            </span>
          </label>
        </div>

        <TurnstileWidget siteKey={program.turnstileSiteKey} onVerify={setTurnstileToken} />

        <button
          type="submit"
          disabled={submitting}
          className="korlance-gradient flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Preparing Secure Razorpay UPI Checkout...
            </>
          ) : (
            <>
              Proceed to Pay ₹{regChoiceAmount.toLocaleString("en-IN")} via UPI / Razorpay
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>

        <p className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <Lock className="h-3.5 w-3.5 text-emerald-600" />
          Encrypted Razorpay Checkout • UPI, Cards &amp; Netbanking Supported • No card/UPI details stored by Korlance
        </p>
      </form>

      {/* Live Price Summary Sidebar */}
      <aside className="lg:col-span-4">
        <div className="sticky top-24 space-y-5 rounded-3xl border border-indigo-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Live Fee Summary</h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {mode}
            </span>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Selected Domain</span>
              <span className="font-bold text-slate-900">{domain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Batch</span>
              <span className="font-semibold text-slate-800 text-right max-w-[180px]">
                {preferredBatch}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <span className="font-semibold text-slate-700">Stage 1 (Pay Today)</span>
              <span className="text-lg font-extrabold text-indigo-700">
                ₹{regChoiceAmount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Stage 2 Program Fee (Later)</span>
              <span className="font-bold text-slate-900">
                ₹{stage2Projected.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
            {program.adjustRegFeeAgainstProgramFee ? (
              <p>
                <strong>Adjustment Active:</strong> Your Stage 1 fee (₹{regChoiceAmount}) is deducted from the ₹{stage2BaseFee.toLocaleString("en-IN")} program fee when you pay Stage 2.
              </p>
            ) : (
              <p>
                Stage 1 books your seat immediately. Stage 2 (₹{stage2BaseFee.toLocaleString("en-IN")}) is paid later via your OTP-protected email link.
              </p>
            )}
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Instant Registration ID after webhook confirmation
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              Month 3 stipend: {program.stipendMaxText} (performance-based)
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
