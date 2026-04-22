"use client";

import Link from "next/link";
import { useMemo } from "react";

import { DashboardCards } from "@/components/DashboardCards";
import { RecentCasesTable } from "@/components/RecentCasesTable";
import { RiskBadge } from "@/components/RiskBadge";
import { formatCurrency } from "@/lib/helpers";
import { getDashboardMetrics, useScamCases } from "@/lib/session-store";

export default function Home() {
  const cases = useScamCases();

  const metrics = useMemo(() => getDashboardMetrics(cases), [cases]);
  const criticalCases = useMemo(
    () => cases.filter((item) => item.riskBand === "Critical").slice(0, 3),
    [cases],
  );

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Operations dashboard</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">E.Fraud</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          Cross-institution scam intelligence and case coordination
        </p>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/cases/new"
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-center text-sm font-semibold text-blue-700 transition hover:bg-blue-100 sm:w-auto"
          >
            Create New Case
          </Link>
          <Link
            href="/network"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-slate-400 sm:w-auto"
          >
            Explore network
          </Link>
        </div>
      </header>

      <DashboardCards metrics={metrics} />

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <RecentCasesTable cases={cases} />

        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Critical queue</h3>
          <p className="text-sm text-slate-600">
            Immediate review queue for highest-severity cases detected in this session.
          </p>

          {criticalCases.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-600">
              No critical cases currently open.
            </p>
          ) : (
            criticalCases.map((caseItem) => (
              <Link
                key={caseItem.id}
                href={`/cases/${caseItem.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-3 transition hover:-translate-y-0.5 hover:border-red-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{caseItem.id}</p>
                  <RiskBadge band={caseItem.riskBand} />
                </div>
                <p className="mt-1 text-sm text-slate-600">{caseItem.complaintType}</p>
                <p className="mt-2 text-sm font-medium text-rose-700">{formatCurrency(caseItem.amount)}</p>
              </Link>
            ))
          )}
        </aside>
      </section>
    </div>
  );
}
