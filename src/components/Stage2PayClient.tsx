"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, KeyRound, Loader2, Lock, Mail } from "lucide-react";
import { openRazorpayCheckout } from "@/lib/razorpay-client";
import { TurnstileWidget } from "./TurnstileWidget";

interface VerifiedRegistrationSummary {
  registrationCode: string;
  fullName: string;
  email: string;
  domain: string;
  mode: "ONLINE" | "OFFLINE";
  preferredBatch: string;
  status: string;
  stage1PaidAmount: number;
  stage2PaidAmount: number;
  baseProgramFee: number;
  adjustRegFeeAgainstProgramFee: boolean;
  stage2Due: number;
  payments: {
    stage: string;
    amountInRupees: number;
    razorpayPaymentId: string | null;
    paidAt: string | null;
  }[];
}

export function Stage2PayClient({
  registrationCode,
  turnstileSiteKey,
}: {
  registrationCode: string;
  turnstileSiteKey: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [summary, setSummary] = useState<VerifiedRegistrationSummary | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/pay/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode, email, turnstileToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send OTP.");
      } else {
        setOtpSent(true);
        setMessage(data.message);
      }
    } catch {
      setError("Network error while requesting OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/pay/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode, email, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "OTP verification failed.");
      } else {
        setSummary(data.registration);
      }
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayStage2 = async () => {
    if (!summary) return;
    setError(null);
    setPaying(true);

    try {
      const res = await fetch("/api/pay/create-stage2-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to initiate Stage 2 payment.");
        setPaying(false);
        return;
      }

      await openRazorpayCheckout(
        data,
        `Stage 2 Program Fee (${summary.domain} - ${summary.mode})`,
        (statusUrl) => router.push(statusUrl),
        (msg) => {
          setPaying(false);
          if (msg) setError(msg);
        }
      );
    } catch {
      setError("Network error while starting Razorpay Checkout.");
      setPaying(false);
    }
  };

  if (!summary) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
          <Lock className="h-3.5 w-3.5" /> OTP-Protected Student Portal
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
          Verify Gmail to Access Stage 2 Payment
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Registration ID: <strong className="font-mono text-indigo-700">{registrationCode}</strong>.
          For your privacy, verify the Gmail address used during registration.
        </p>

        {error ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        ) : null}
        {message ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        ) : null}

        {!otpSent ? (
          <form onSubmit={handleRequestOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-800">Registered Gmail *</label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <TurnstileWidget siteKey={turnstileSiteKey} onVerify={setTurnstileToken} />

            <button
              type="submit"
              disabled={loading}
              className="korlance-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-md"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Send Verification OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-800">6-Digit OTP *</label>
              <div className="relative mt-1.5">
                <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 font-mono text-base tracking-widest focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="korlance-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-md"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Verify OTP &amp; View Fee Summary
            </button>

            <button
              type="button"
              onClick={() => setOtpSent(false)}
              className="w-full text-center text-xs font-semibold text-indigo-600 hover:underline"
            >
              Change Gmail or resend OTP
            </button>
          </form>
        )}
      </div>
    );
  }

  const alreadyPaidStage2 = summary.stage2PaidAmount > 0;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Identity Verified
        </span>
        <span className="font-mono text-xs font-bold text-slate-500">
          {summary.registrationCode}
        </span>
      </div>

      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
        Stage 2 Program Fee Summary
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        You are one step closer to your career, <strong>{summary.fullName}</strong>.
      </p>

      {error ? (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-600">Domain</span>
          <span className="font-bold text-slate-900">{summary.domain}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Mode</span>
          <span className="font-bold text-slate-900">{summary.mode}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Batch</span>
          <span className="font-semibold text-slate-900">{summary.preferredBatch}</span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3">
          <span className="text-slate-600">Stage 1 Registration Paid</span>
          <span className="font-bold text-emerald-700">
            ₹{summary.stage1PaidAmount.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Program Fee ({summary.mode})</span>
          <span className="font-semibold text-slate-900">
            ₹{summary.baseProgramFee.toLocaleString("en-IN")}
          </span>
        </div>
        {summary.adjustRegFeeAgainstProgramFee ? (
          <div className="flex justify-between text-xs text-indigo-700">
            <span>Stage 1 Adjustment Applied</span>
            <span>- ₹{summary.stage1PaidAmount.toLocaleString("en-IN")}</span>
          </div>
        ) : null}
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
          <span className="font-extrabold text-slate-900">Stage 2 Payable Now</span>
          <span className="text-xl font-extrabold text-indigo-700">
            ₹{(alreadyPaidStage2 ? 0 : summary.stage2Due).toLocaleString("en-IN")}
          </span>
        </div>
      </div>

      {alreadyPaidStage2 ? (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
            Both Stage 1 and Stage 2 payments are complete! Your enrolment is confirmed.
          </div>
          <a
            href={`/api/payments/receipt?reg=${encodeURIComponent(summary.registrationCode)}`}
            className="korlance-gradient inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white"
          >
            Download Official PDF Receipt
          </a>
        </div>
      ) : (
        <button
          type="button"
          onClick={handlePayStage2}
          disabled={paying}
          className="korlance-gradient mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-extrabold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
        >
          {paying ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Opening Razorpay UPI Checkout...
            </>
          ) : (
            <>
              Pay ₹{summary.stage2Due.toLocaleString("en-IN")} Program Fee via UPI / Razorpay
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
