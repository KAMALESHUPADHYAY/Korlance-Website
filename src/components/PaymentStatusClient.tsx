"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface PaymentStatusData {
  registrationCode: string;
  firstName: string;
  maskedEmail: string;
  domain: string;
  mode: string;
  preferredBatch: string;
  registrationStatus: string;
  stage: "STAGE_1_REGISTRATION" | "STAGE_2_PROGRAM_FEE";
  paymentStatus: "CREATED" | "CAPTURED" | "FAILED" | "REFUNDED";
  amountInRupees: number;
  razorpayPaymentId: string | null;
  failureReason: string | null;
  receiptReady: boolean;
}

export function PaymentStatusClient({
  regCode,
  orderId,
}: {
  regCode: string;
  orderId: string;
}) {
  const hasParams = Boolean(regCode && orderId);
  const [data, setData] = useState<PaymentStatusData | null>(null);
  const [polling, setPolling] = useState(hasParams);
  const [pollCount, setPollCount] = useState(0);
  const [error, setError] = useState<string | null>(
    hasParams ? null : "Missing registration or order reference."
  );
  const confettiFiredRef = useRef(false);

  useEffect(() => {
    if (!hasParams) {
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const poll = async (attempt: number) => {
      try {
        const res = await fetch(
          `/api/payments/status?reg=${encodeURIComponent(regCode)}&order=${encodeURIComponent(
            orderId
          )}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          if (!cancelled) {
            setError(j.error || "Unable to fetch payment status.");
            setPolling(false);
          }
          return;
        }
        const json = (await res.json()) as PaymentStatusData;
        if (cancelled) return;

        setData(json);
        setPollCount(attempt + 1);

        if (json.paymentStatus === "CAPTURED" || json.paymentStatus === "FAILED") {
          setPolling(false);
          return;
        }

        if (attempt < 10) {
          timer = setTimeout(() => poll(attempt + 1), 2000);
        } else {
          setPolling(false);
        }
      } catch {
        if (!cancelled) {
          setError("Network issue while checking payment confirmation.");
          setPolling(false);
        }
      }
    };

    poll(0);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [hasParams, regCode, orderId]);

  useEffect(() => {
    if (data?.paymentStatus === "CAPTURED" && !confettiFiredRef.current) {
      confettiFiredRef.current = true;
      confetti({
        particleCount: 110,
        spread: 75,
        origin: { y: 0.6 },
      });
    }
  }, [data?.paymentStatus]);

  if (error) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-12 w-12 text-rose-500" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Status Check Issue</h1>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
        <Link
          href="/register"
          className="korlance-gradient mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white"
        >
          Back to Registration
        </Link>
      </div>
    );
  }

  if (!data || (polling && data.paymentStatus === "CREATED")) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-indigo-100 bg-white p-8 text-center shadow-sm">
        <Loader2 className="mx-auto h-12 w-12 animate-spin text-indigo-600" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Verifying Payment Webhook...
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Waiting for Razorpay server-to-server webhook confirmation for{" "}
          <strong className="font-mono">{regCode}</strong>. Please keep this page open ({pollCount}/11).
        </p>
      </div>
    );
  }

  if (data.paymentStatus === "CAPTURED") {
    const isStage2 = data.stage === "STAGE_2_PROGRAM_FEE";
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-lg">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900">
          Congratulations, {data.firstName}!
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {isStage2
            ? "Your Stage 2 Program Fee is verified and you are officially ENROLLED at Korlance!"
            : "Your Stage 1 Registration is verified and your seat is booked!"}
        </p>

        <div className="mt-6 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Registration ID</span>
            <span className="font-mono font-extrabold text-indigo-700">
              {data.registrationCode}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Email</span>
            <span className="font-semibold text-slate-900">{data.maskedEmail}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Domain &amp; Mode</span>
            <span className="font-semibold text-slate-900">
              {data.domain} ({data.mode})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Amount Verified</span>
            <span className="font-bold text-emerald-700">
              ₹{data.amountInRupees.toLocaleString("en-IN")}
            </span>
          </div>
          {data.razorpayPaymentId ? (
            <div className="flex justify-between">
              <span className="text-slate-600">Payment ID</span>
              <span className="font-mono text-xs text-slate-800">{data.razorpayPaymentId}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {data.receiptReady ? (
            <a
              href={`/api/payments/receipt?reg=${encodeURIComponent(
                data.registrationCode
              )}&order=${encodeURIComponent(orderId)}`}
              className="korlance-gradient inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold text-white shadow-md"
            >
              <Download className="h-4 w-4" />
              Download PDF Receipt
            </a>
          ) : (
            <Link
              href={`/pay/${encodeURIComponent(data.registrationCode)}`}
              className="korlance-gradient inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold text-white shadow-md"
            >
              Proceed to Stage 2 Program Fee
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-2xl border border-slate-300 px-6 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
      <AlertCircle className="mx-auto h-12 w-12 text-amber-500" />
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
        {data.paymentStatus === "FAILED"
          ? "Payment Failed"
          : "Webhook Confirmation Still Pending"}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {data.paymentStatus === "FAILED"
          ? data.failureReason || "Your payment could not be completed. No seat was lost — you can retry safely."
          : "Razorpay has not confirmed this payment via webhook yet. If money was debited, check your email in 2-3 minutes or refresh status."}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" /> Refresh Status
        </button>
        <Link
          href={
            data.stage === "STAGE_2_PROGRAM_FEE"
              ? `/pay/${encodeURIComponent(data.registrationCode)}`
              : "/register"
          }
          className="korlance-gradient inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-white"
        >
          Retry Payment
        </Link>
      </div>
    </div>
  );
}
