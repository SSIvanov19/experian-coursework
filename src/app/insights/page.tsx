"use client";

import { useMemo } from "react";

import { formatCompactNumber, formatCurrency } from "@/lib/helpers";
import { getInsightsMetrics, useScamCases } from "@/lib/session-store";

export default function InsightsPage() {
  const cases = useScamCases();

  const metrics = useMemo(() => getInsightsMetrics(cases), [cases]);

  const maxRiskBand = Math.max(...metrics.casesByRiskBand.map((item) => item.count), 1);
  const maxScamType = Math.max(...metrics.topScamTypes.map((item) => item.count), 1);
  const maxInstitution = Math.max(...metrics.topLinkedInstitutions.map((item) => item.linkedCases), 1);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Jury demo analytics</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Demo Insights</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          Session-level perspective on scam volume, likely reimbursements, linked institutions, and risk
          concentration for rapid steering decisions.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm uppercase tracking-[0.1em] text-slate-500">Total scam volume</p>
          <p className="mt-3 text-3xl font-semibold text-rose-700">{formatCurrency(metrics.totalScamVolume)}</p>
        </article>
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <p className="text-sm uppercase tracking-[0.1em] text-emerald-700">Estimated reimbursed losses</p>
          <p className="mt-3 text-3xl font-semibold text-emerald-700">
            {formatCurrency(metrics.estimatedReimbursedLosses)}
          </p>
        </article>
        <article className="rounded-2xl border border-blue-200 bg-blue-50 p-5 shadow-sm">
          <p className="text-sm uppercase tracking-[0.1em] text-blue-700">Cases in session</p>
          <p className="mt-3 text-3xl font-semibold text-blue-700">{cases.length}</p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm uppercase tracking-[0.1em] text-slate-500">Average case amount</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">
            {formatCurrency(cases.length > 0 ? metrics.totalScamVolume / cases.length : 0)}
          </p>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Top scam types</h3>
          <p className="mt-2 text-sm text-slate-600">Distribution by complaint classification.</p>
          <div className="mt-4 space-y-3">
            {metrics.topScamTypes.map((item) => (
              <div key={item.type}>
                <div className="mb-1 flex items-center justify-between text-sm text-slate-700">
                  <span>{item.type}</span>
                  <span>
                    {item.count} case(s) | {formatCompactNumber(item.volume)} GBP
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${(item.count / maxScamType) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Top linked institutions</h3>
          <p className="mt-2 text-sm text-slate-600">Receiving institutions most present in linked reports.</p>
          <div className="mt-4 space-y-3">
            {metrics.topLinkedInstitutions.map((item) => (
              <div key={item.institution}>
                <div className="mb-1 flex items-center justify-between text-sm text-slate-700">
                  <span>{item.institution}</span>
                  <span>{item.linkedCases} weighted links</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-rose-500"
                    style={{ width: `${(item.linkedCases / maxInstitution) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Most reused entity markers</h3>
          <p className="mt-2 text-sm text-slate-600">Key identifiers repeatedly seen across scam reports.</p>

          <div className="mt-4 space-y-2">
            {metrics.mostReusedEntityMarkers.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 px-3 py-3 text-sm text-slate-600">
                No reused markers in this session.
              </p>
            ) : (
              metrics.mostReusedEntityMarkers.map((item) => (
                <article
                  key={item.marker}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <p className="truncate text-sm text-slate-900">{item.marker}</p>
                  <p className="text-xs text-slate-500">Appears in {item.count} case(s)</p>
                </article>
              ))
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Cases by risk band</h3>
          <p className="mt-2 text-sm text-slate-600">Current session distribution across severity levels.</p>

          <div className="mt-4 space-y-3">
            {metrics.casesByRiskBand.map((item) => (
              <div key={item.band}>
                <div className="mb-1 flex items-center justify-between text-sm text-slate-700">
                  <span>{item.band}</span>
                  <span>{item.count} case(s)</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${(item.count / maxRiskBand) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
