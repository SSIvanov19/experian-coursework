"use client";

import { useState } from "react";

import { createCaseDraftDefaults } from "@/lib/helpers";
import { COMPLAINT_TYPES, PAYMENT_RAILS, type ScamCaseDraft } from "@/lib/types";

interface CaseFormProps {
  onCreateCase: (draft: ScamCaseDraft) => void;
}

export function CaseForm({ onCreateCase }: CaseFormProps) {
  const [draft, setDraft] = useState<ScamCaseDraft>(() => {
    const defaults = createCaseDraftDefaults();
    return {
      ...defaults,
      timestamp: "",
    };
  });
  const [error, setError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends keyof ScamCaseDraft>(field: K, value: ScamCaseDraft[K]): void {
    setDraft((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (draft.amount <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      onCreateCase(draft);
    } catch {
      setError("Case creation failed. Please retry.");
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Transaction details</h3>
        <p className="mt-1 text-sm text-slate-600">Capture payment, account, and institution context.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Sending institution</span>
            <input
              required
              value={draft.sendingInstitution}
              onChange={(event) => updateField("sendingInstitution", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Receiving institution</span>
            <input
              required
              value={draft.receivingInstitution}
              onChange={(event) => updateField("receivingInstitution", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Victim account ID</span>
            <input
              required
              value={draft.victimAccountId}
              onChange={(event) => updateField("victimAccountId", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Receiving account ID</span>
            <input
              required
              value={draft.receivingAccountId}
              onChange={(event) => updateField("receivingAccountId", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Amount (EUR)</span>
            <input
              required
              min={1}
              type="number"
              value={draft.amount}
              onChange={(event) => updateField("amount", Number(event.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Timestamp</span>
            <input
              required
              type="datetime-local"
              value={draft.timestamp}
              onChange={(event) => updateField("timestamp", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Payment rail</span>
            <select
              value={draft.paymentRail}
              onChange={(event) => updateField("paymentRail", event.target.value as ScamCaseDraft["paymentRail"])}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            >
              {PAYMENT_RAILS.map((rail) => (
                <option key={rail} value={rail}>
                  {rail}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Complaint type</span>
            <select
              value={draft.complaintType}
              onChange={(event) =>
                updateField("complaintType", event.target.value as ScamCaseDraft["complaintType"])
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            >
              {COMPLAINT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-900">Beneficiary and identity markers</h3>
        <p className="mt-1 text-sm text-slate-600">
          Capture reusable entities to support network linking and pattern confidence.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Beneficiary name</span>
            <input
              required
              value={draft.beneficiaryName}
              onChange={(event) => updateField("beneficiaryName", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Phone</span>
            <input
              required
              value={draft.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Email</span>
            <input
              required
              type="email"
              value={draft.email}
              onChange={(event) => updateField("email", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Device ID</span>
            <input
              required
              value={draft.deviceId}
              onChange={(event) => updateField("deviceId", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5 md:col-span-2">
            <span className="text-sm text-slate-600">IP address</span>
            <input
              required
              value={draft.ipAddress}
              onChange={(event) => updateField("ipAddress", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-900">Narrative evidence</h3>
        <p className="mt-1 text-sm text-slate-600">Capture victim statement and analyst judgement text.</p>
        <div className="mt-4 space-y-4">
          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Victim statement</span>
            <textarea
              required
              rows={4}
              value={draft.victimStatement}
              onChange={(event) => updateField("victimStatement", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-sm text-slate-600">Analyst notes</span>
            <textarea
              rows={3}
              value={draft.analystNotes}
              onChange={(event) => updateField("analystNotes", event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
            />
          </label>
        </div>
      </section>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
        <p className="text-sm text-slate-500">
          Case data is stored in session only and resets when the browser session ends.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Creating case..." : "Create Case and Score"}
        </button>
      </div>
    </form>
  );
}
