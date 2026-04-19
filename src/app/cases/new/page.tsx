"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { CaseForm } from "@/components/CaseForm";
import { createCase } from "@/lib/session-store";
import { type ScamCaseDraft } from "@/lib/types";

export default function NewCasePage() {
  const router = useRouter();

  function handleCreateCase(draft: ScamCaseDraft): void {
    const created = createCase(draft);
    router.push(`/cases/${created.id}`);
  }

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Case Intake</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Create New Scam Case</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          Submit a suspected APP scam report with entity markers, narrative evidence, and payment context.
          Risk signals are generated instantly and stored only for this browser session.
        </p>
        <div className="mt-4">
          <Link
            href="/"
            className="inline-flex rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-400"
          >
            Back to dashboard
          </Link>
        </div>
      </header>

      <CaseForm onCreateCase={handleCreateCase} />
    </div>
  );
}
