"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Plus } from "lucide-react";

interface ConfigData {
  regFeeOption1: number;
  regFeeOption2: number;
  onlineProgramFee: number;
  offlineProgramFee: number;
  adjustRegFeeAgainstProgramFee: boolean;
  stipendMaxText: string;
  stipendEligibility: string;
  stipendCriteria: string;
  stipendWhoPays: string;
  stipendPaymentDate: string;
  stipendDisclaimer: string;
}

interface BatchItem {
  id: string;
  name: string;
  startDate: string;
  isActive: boolean;
}

export function AdminSettingsClient({
  initialConfig,
  initialBatches,
}: {
  initialConfig: ConfigData;
  initialBatches: BatchItem[];
}) {
  const [config, setConfig] = useState<ConfigData>(initialConfig);
  const [batches, setBatches] = useState<BatchItem[]>(initialBatches);
  const [newBatchName, setNewBatchName] = useState("");
  const [newBatchDate, setNewBatchDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Failed to save settings.");
      } else {
        setConfig(data.config);
        setNotice("Pricing, adjustment toggle, and stipend terms saved!");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBatchName || !newBatchDate) return;
    const res = await fetch("/api/admin/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newBatchName,
        startDate: newBatchDate,
        isActive: true,
        sortOrder: batches.length + 1,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setBatches((prev) => [...prev, data.batch]);
      setNewBatchName("");
      setNewBatchDate("");
      setNotice("New batch added.");
    }
  };

  const handleToggleBatch = async (id: string, isActive: boolean) => {
    const res = await fetch("/api/admin/batches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    if (res.ok) {
      setBatches((prev) =>
        prev.map((b) => (b.id === id ? { ...b, isActive: !isActive } : b))
      );
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Pricing, Batches &amp; Stipend Settings
        </h1>
        <p className="text-sm text-slate-600">
          All changes immediately apply to new registrations, Stage 2 calculations, and public pages.
        </p>
      </div>

      {notice ? (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4" /> {notice}
        </div>
      ) : null}

      <form
        onSubmit={handleSaveConfig}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-lg font-extrabold text-slate-900">Program Pricing (INR)</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Stage 1 Registration Option 1 (₹)
            </label>
            <input
              type="number"
              value={config.regFeeOption1}
              onChange={(e) =>
                setConfig({ ...config, regFeeOption1: Number(e.target.value) })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Stage 1 Registration Option 2 (₹)
            </label>
            <input
              type="number"
              value={config.regFeeOption2}
              onChange={(e) =>
                setConfig({ ...config, regFeeOption2: Number(e.target.value) })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Stage 2 Online Program Fee (₹)
            </label>
            <input
              type="number"
              value={config.onlineProgramFee}
              onChange={(e) =>
                setConfig({ ...config, onlineProgramFee: Number(e.target.value) })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Stage 2 Offline Program Fee (₹)
            </label>
            <input
              type="number"
              value={config.offlineProgramFee}
              onChange={(e) =>
                setConfig({ ...config, offlineProgramFee: Number(e.target.value) })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={config.adjustRegFeeAgainstProgramFee}
            onChange={(e) =>
              setConfig({ ...config, adjustRegFeeAgainstProgramFee: e.target.checked })
            }
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          <div>
            <div className="text-sm font-bold text-slate-900">
              Adjust registration amount against program fee
            </div>
            <div className="text-xs text-slate-600">
              Default OFF. When ON, Stage 2 Razorpay order is computed on server as (Program Fee − Stage 1 Paid).
            </div>
          </div>
        </label>

        <h2 className="border-t border-slate-100 pt-5 text-lg font-extrabold text-slate-900">
          Stipend &amp; Performance Terms (Shown on Landing Page &amp; /terms)
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Stipend Headline Text
            </label>
            <input
              type="text"
              value={config.stipendMaxText}
              onChange={(e) => setConfig({ ...config, stipendMaxText: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Eligibility
            </label>
            <textarea
              rows={2}
              value={config.stipendEligibility}
              onChange={(e) =>
                setConfig({ ...config, stipendEligibility: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Performance Criteria
            </label>
            <textarea
              rows={3}
              value={config.stipendCriteria}
              onChange={(e) =>
                setConfig({ ...config, stipendCriteria: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">
                Who Pays
              </label>
              <input
                type="text"
                value={config.stipendWhoPays}
                onChange={(e) => setConfig({ ...config, stipendWhoPays: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">
                Payment Date
              </label>
              <input
                type="text"
                value={config.stipendPaymentDate}
                onChange={(e) =>
                  setConfig({ ...config, stipendPaymentDate: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Mandatory Disclaimer
            </label>
            <input
              type="text"
              value={config.stipendDisclaimer}
              onChange={(e) =>
                setConfig({ ...config, stipendDisclaimer: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="korlance-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-extrabold text-white shadow-md"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Save Pricing &amp; Stipend Settings
        </button>
      </form>

      {/* Batches Management */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-extrabold text-slate-900">Preferred Batches</h2>
        <form onSubmit={handleAddBatch} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            required
            value={newBatchName}
            onChange={(e) => setNewBatchName(e.target.value)}
            placeholder="e.g., September 2026 Batch"
            className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
          <input
            type="date"
            required
            value={newBatchDate}
            onChange={(e) => setNewBatchDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="korlance-gradient inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" /> Add Batch
          </button>
        </form>

        <div className="mt-5 divide-y divide-slate-100">
          {batches.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <div className="font-bold text-slate-900">{b.name}</div>
                <div className="text-xs text-slate-500">Starts: {b.startDate}</div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleBatch(b.id, b.isActive)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  b.isActive
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {b.isActive ? "Active" : "Paused"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
