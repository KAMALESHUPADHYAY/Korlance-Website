"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  Copy,
  Download,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { DOMAIN_NAMES, STATUS_META } from "@/lib/constants";

interface PaymentItem {
  id: string;
  stage: string;
  amountInRupees: number;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  method: string | null;
  status: string;
  paidAt: string | null;
}

interface CertificateItem {
  id: string;
  certificateCode: string;
  certificateType: string;
  startDate: string;
  endDate: string;
}

interface RegistrationItem {
  id: string;
  registrationCode: string;
  fullName: string;
  email: string;
  mobile: string;
  state: string;
  city: string;
  collegeOrOrg: string;
  qualification: string;
  graduationYear: string;
  domain: string;
  mode: "ONLINE" | "OFFLINE";
  preferredBatch: string;
  status: string;
  stage1PaidAmount: number;
  stage2PaidAmount: number;
  totalPaid: number;
  outstandingAmount: number;
  adminNotes: string | null;
  emailFailed: boolean;
  createdAt: string;
  payments: PaymentItem[];
  certificates: CertificateItem[];
}

interface AdminStats {
  totalRegistrations: number;
  todayCount: number;
  totalRevenue: number;
  totalStage1Revenue: number;
  totalStage2Revenue: number;
  onlineRevenue: number;
  offlineRevenue: number;
  onlineCount: number;
  offlineCount: number;
  stuckAtRegisteredCount: number;
}

interface AuditItem {
  id: string;
  actor: string;
  action: string;
  details: string | null;
  createdAt: string;
}

export function AdminDashboardClient({ batches }: { batches: string[] }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [items, setItems] = useState<RegistrationItem[]>([]);
  const [audit, setAudit] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const [q, setQ] = useState("");
  const [mode, setMode] = useState("");
  const [domain, setDomain] = useState("");
  const [batch, setBatch] = useState("");
  const [status, setStatus] = useState("");

  const [selected, setSelected] = useState<RegistrationItem | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editReason, setEditReason] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [certType, setCertType] = useState<"TRAINING" | "INTERNSHIP">("TRAINING");
  const [certStart, setCertStart] = useState("2026-06-01");
  const [certEnd, setCertEnd] = useState("2026-08-31");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const fetchRegistrations = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (mode) params.set("mode", mode);
    if (domain) params.set("domain", domain);
    if (batch) params.set("batch", batch);
    if (status) params.set("status", status);

    const res = await fetch(`/api/admin/registrations?${params.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch");
    return res.json();
  }, [q, mode, domain, batch, status]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchRegistrations();
      setStats(data.stats);
      setItems(data.registrations);
      setAudit(data.recentAudit || []);
    } catch {
      showToast("Unable to load registrations.");
    } finally {
      setLoading(false);
    }
  }, [fetchRegistrations]);

  useEffect(() => {
    let active = true;
    fetchRegistrations()
      .then((data) => {
        if (!active) return;
        setStats(data.stats);
        setItems(data.registrations);
        setAudit(data.recentAudit || []);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        showToast("Unable to load registrations.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchRegistrations]);

  const openManage = (item: RegistrationItem) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.adminNotes || "");
    setEditReason("");
  };

  const handleSaveManage = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/registrations/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus !== selected.status ? editStatus : undefined,
          adminNotes: editNotes,
          reason: editReason || "Updated via Admin Dashboard",
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        showToast(j.error || "Update failed.");
      } else {
        showToast("Registration updated & logged.");
        setSelected(null);
        loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResendEmail = async (id: string, type: string) => {
    const res = await fetch(`/api/admin/registrations/${id}/resend-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(j.error || "Email resend failed.");
    } else {
      showToast("Email sent successfully.");
      loadData();
    }
  };

  const handleCopyPayLink = async (regCode: string) => {
    const url = `${window.location.origin}/pay/${regCode}`;
    await navigator.clipboard.writeText(url);
    showToast(`Copied reminder link: ${url}`);
  };

  const handleIssueCertificate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: selected.id,
          certificateType: certType,
          startDate: certStart,
          endDate: certEnd,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(j.error || "Failed to issue certificate.");
      } else {
        showToast(`Certificate issued: ${j.certificate.certificateCode}`);
        setSelected(null);
        loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Registrations &amp; Revenue Overview
          </h1>
          <p className="text-sm text-slate-600">
            Track Stage 1 seat bookings, Stage 2 enrolments, failed emails, and certificates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatus(status === "REGISTERED" ? "" : "REGISTERED")}
            className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
              status === "REGISTERED"
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Stuck at Stage 1 ({stats?.stuckAtRegisteredCount ?? 0})
          </button>
          <a
            href="/api/admin/export"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-indigo-600" /> Export CSV
          </a>
          <button
            type="button"
            onClick={loadData}
            className="korlance-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {toast ? (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-900">
          {toast}
        </div>
      ) : null}

      {/* Pastel Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Total Registrations
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats?.totalRegistrations ?? 0}
          </div>
          <div className="mt-1 text-xs font-medium text-blue-800">
            Today: {stats?.todayCount ?? 0} new
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Total Verified Revenue
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            ₹{(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-800">
            Stage 1: ₹{(stats?.totalStage1Revenue ?? 0).toLocaleString("en-IN")} • Stage 2: ₹
            {(stats?.totalStage2Revenue ?? 0).toLocaleString("en-IN")}
          </div>
        </div>

        <div className="rounded-2xl border border-purple-100 bg-purple-50/80 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-purple-700">
            Online vs Offline Revenue
          </div>
          <div className="mt-2 text-lg font-extrabold text-slate-900">
            Online: ₹{(stats?.onlineRevenue ?? 0).toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-xs font-bold text-purple-900">
            Offline: ₹{(stats?.offlineRevenue ?? 0).toLocaleString("en-IN")} ({stats?.offlineCount ?? 0} learners)
          </div>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50/80 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Pending Stage 2 Follow-up
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {stats?.stuckAtRegisteredCount ?? 0}
          </div>
          <div className="mt-1 text-xs font-medium text-amber-900">
            Online count: {stats?.onlineCount ?? 0} • Offline: {stats?.offlineCount ?? 0}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, Gmail, mobile, KOR ID, Payment ID..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="">All Modes</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
          </select>

          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="">All Domains</option>
            {DOMAIN_NAMES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
          >
            <option value="">All Statuses</option>
            {Object.keys(STATUS_META).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">All Batches</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setMode("");
              setDomain("");
              setBatch("");
              setStatus("");
            }}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Reg ID / Date</th>
                <th className="px-4 py-3">Candidate</th>
                <th className="px-4 py-3">Track &amp; Batch</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Paid / Due</th>
                <th className="px-4 py-3">Payment IDs</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No registrations found matching current filters.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const meta = STATUS_META[item.status] || {
                    label: item.status,
                    badgeClass: "bg-slate-100 text-slate-700",
                  };
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-mono font-bold text-indigo-700">
                          {item.registrationCode}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {new Date(item.createdAt).toLocaleDateString("en-IN")}
                        </div>
                        {item.emailFailed ? (
                          <span className="mt-1 inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                            <AlertTriangle className="h-3 w-3" /> Email Failed
                          </span>
                        ) : null}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="font-bold text-slate-900">{item.fullName}</div>
                        <div className="text-slate-600">{item.email}</div>
                        <div className="text-slate-500">+91 {item.mobile}</div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="font-bold text-slate-900">{item.domain}</div>
                        <div className="text-slate-600">{item.mode}</div>
                        <div className="text-[11px] text-slate-500">{item.preferredBatch}</div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-1 text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="font-bold text-emerald-700">
                          Paid: ₹{item.totalPaid.toLocaleString("en-IN")}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          (S1: ₹{item.stage1PaidAmount} • S2: ₹{item.stage2PaidAmount})
                        </div>
                        <div className="font-semibold text-amber-700">
                          Due: ₹{item.outstandingAmount.toLocaleString("en-IN")}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top font-mono text-[11px] text-slate-600">
                        {item.payments.length === 0 ? (
                          <span className="text-slate-400">None</span>
                        ) : (
                          item.payments.map((p) => (
                            <div key={p.id} className="truncate max-w-[160px]">
                              {p.stage === "STAGE_1_REGISTRATION" ? "S1:" : "S2:"}{" "}
                              {p.razorpayPaymentId || p.razorpayOrderId} ({p.status})
                            </div>
                          ))
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => openManage(item)}
                            className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 font-bold text-indigo-700 hover:bg-indigo-100"
                          >
                            Manage
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleResendEmail(
                                item.id,
                                item.stage2PaidAmount > 0 ? "ENROLMENT" : "FEE_LINK"
                              )
                            }
                            title="Resend Email"
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-700 hover:bg-slate-50"
                          >
                            <Mail className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyPayLink(item.registrationCode)}
                            title="Copy Stage 2 Payment Link"
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-700 hover:bg-slate-50"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
          Recent Payment &amp; Admin Audit Log
        </h2>
        <div className="mt-3 max-h-56 overflow-y-auto divide-y divide-slate-100 text-xs">
          {audit.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div>
                <span className="font-bold text-indigo-700">{a.action}</span>{" "}
                <span className="text-slate-500">by {a.actor}</span> —{" "}
                <span className="text-slate-700">{a.details}</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {new Date(a.createdAt).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Manage Registration Modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {selected.fullName}
                </h2>
                <p className="font-mono text-xs text-indigo-700">
                  {selected.registrationCode} • {selected.domain} ({selected.mode})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <strong>Email:</strong> {selected.email}
                </div>
                <div>
                  <strong>Mobile:</strong> +91 {selected.mobile}
                </div>
                <div>
                  <strong>Location:</strong> {selected.city}, {selected.state}
                </div>
                <div>
                  <strong>College/Org:</strong> {selected.collegeOrOrg}
                </div>
                <div>
                  <strong>Qualification:</strong> {selected.qualification} ({selected.graduationYear})
                </div>
                <div>
                  <strong>Batch:</strong> {selected.preferredBatch}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Manual Status Change
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
                  >
                    {Object.keys(STATUS_META).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Audit Reason
                  </label>
                  <input
                    type="text"
                    value={editReason}
                    onChange={(e) => setEditReason(e.target.value)}
                    placeholder="Reason for status update"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm"
                  placeholder="Internal notes about this trainee..."
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSaveManage}
                  disabled={saving}
                  className="korlance-gradient rounded-xl px-5 py-2.5 text-xs font-extrabold text-white"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => handleResendEmail(selected.id, "FEE_LINK")}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Send Stage 2 Link Email
                </button>
                {selected.stage2PaidAmount > 0 ? (
                  <a
                    href={`/api/payments/receipt?reg=${encodeURIComponent(
                      selected.registrationCode
                    )}`}
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Download Receipt PDF
                  </a>
                ) : null}
              </div>

              {/* Certificate Issuance */}
              <div className="border-t border-slate-200 pt-5">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <Award className="h-4 w-4 text-purple-600" /> Issue Verified Certificate
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <select
                    value={certType}
                    onChange={(e) => setCertType(e.target.value as "TRAINING" | "INTERNSHIP")}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="TRAINING">Training Completion</option>
                    <option value="INTERNSHIP">Internship Certificate</option>
                  </select>
                  <input
                    type="date"
                    value={certStart}
                    onChange={(e) => setCertStart(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="date"
                    value={certEnd}
                    onChange={(e) => setCertEnd(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleIssueCertificate}
                  disabled={saving}
                  className="mt-3 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700"
                >
                  Generate Certificate ID
                </button>

                {selected.certificates.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {selected.certificates.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      >
                        <span className="font-mono font-bold text-indigo-700">
                          {c.certificateCode} ({c.certificateType})
                        </span>
                        <div className="flex gap-3">
                          <a
                            href={`/verify/${c.certificateCode}`}
                            target="_blank"
                            className="font-bold text-indigo-600 underline"
                          >
                            Verify Page
                          </a>
                          <a
                            href={`/api/certificates/${c.certificateCode}`}
                            className="font-bold text-purple-600 underline"
                          >
                            PDF
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
