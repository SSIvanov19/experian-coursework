"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";

import { LiabilityRecommendation } from "@/components/LiabilityRecommendation";
import { LinkedEntities } from "@/components/LinkedEntities";
import { RecommendedActions } from "@/components/RecommendedActions";
import { RiskBadge } from "@/components/RiskBadge";
import { RiskScoreCard } from "@/components/RiskScoreCard";
import { SeenElsewherePanel } from "@/components/SeenElsewherePanel";
import { formatCurrency, formatDateTime, getCaseLinkSummary } from "@/lib/helpers";
import { useScamCases } from "@/lib/session-store";

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const cases = useScamCases();

  const caseItem = useMemo(
    () => cases.find((item) => item.id === params.id),
    [cases, params.id],
  );

  const linkSummary = useMemo(() => {
    if (!caseItem) {
      return null;
    }

    return getCaseLinkSummary(caseItem, cases);
  }, [caseItem, cases]);

  const relatedCases = useMemo(() => {
    if (!linkSummary) {
      return [];
    }

    const linkedIdSet = new Set(linkSummary.linkedCaseIds);
    return cases.filter((item) => linkedIdSet.has(item.id)).slice(0, 5);
  }, [cases, linkSummary]);

  if (cases.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm">
        Loading case intelligence...
      </div>
    );
  }

  if (!caseItem) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-2xl font-semibold text-slate-900">Case not found</h2>
        <p className="text-slate-600">
          This case is not available in the active browser session. Create a new case or reset demo data.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/cases/new"
            className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"
          >
            Create case
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Case intelligence</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{caseItem.id}</h2>
          </div>
          <RiskBadge band={caseItem.riskBand} />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Sending institution</p>
            <p className="mt-1 font-medium text-slate-900">{caseItem.sendingInstitution}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Receiving institution</p>
            <p className="mt-1 font-medium text-slate-900">{caseItem.receivingInstitution}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Amount</p>
            <p className="mt-1 font-medium text-rose-700">{formatCurrency(caseItem.amount)}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <p className="text-xs uppercase tracking-[0.1em] text-slate-500">Reported</p>
            <p className="mt-1 font-medium text-slate-900">{formatDateTime(caseItem.createdAt)}</p>
          </article>
        </div>

        <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
          {caseItem.scoreExplanation}
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <RiskScoreCard
          title="APP scam likelihood"
          score={caseItem.appScamLikelihood}
          summary="Probability that social engineering directly triggered the payment."
          reasons={caseItem.scoreReasons}
        />
        <RiskScoreCard
          title="Mule-account likelihood"
          score={caseItem.muleLikelihood}
          summary="Probability recipient account is operated or controlled as a mule endpoint."
          reasons={caseItem.scoreReasons.slice(1)}
        />
        <RiskScoreCard
          title="Repeat-pattern confidence"
          score={caseItem.repeatPatternConfidence}
          summary="Confidence in known cluster overlap based on shared identifiers and narrative shape."
          reasons={caseItem.scoreReasons.slice(2)}
        />
        <RiskScoreCard
          title="Receiving-side concentration"
          score={caseItem.receivingRiskConcentration}
          summary="How heavily this receiving side appears in linked and suspicious case activity."
          reasons={caseItem.scoreReasons.slice(0, 4)}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <LinkedEntities caseItem={caseItem} />
        <SeenElsewherePanel caseItem={caseItem} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <RecommendedActions actions={caseItem.recommendedActions} />
        <LiabilityRecommendation
          suggestion={caseItem.liabilitySuggestion}
          appRisk={caseItem.appScamLikelihood}
          muleRisk={caseItem.muleLikelihood}
          receivingRisk={caseItem.receivingRiskConcentration}
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">Linked cases in this session</h3>
          <Link
            href="/network"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
          >
            Open network view
          </Link>
        </div>

        {relatedCases.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-600">
            No additional linked cases were found in this session.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {relatedCases.map((relatedCase) => (
              <Link
                key={relatedCase.id}
                href={`/cases/${relatedCase.id}`}
                className="rounded-xl border border-slate-200 bg-white p-3 transition hover:-translate-y-0.5 hover:border-blue-300"
              >
                <p className="text-sm font-semibold text-slate-900">{relatedCase.id}</p>
                <p className="mt-1 text-xs text-slate-500">{relatedCase.complaintType}</p>
                <p className="mt-2 text-sm text-rose-700">{formatCurrency(relatedCase.amount)}</p>
              </Link>
            ))}
          </div>
        )}

        {linkSummary ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Marker overlap: phone {linkSummary.markerCounts.phone}, email {linkSummary.markerCounts.email},
            device {linkSummary.markerCounts.device}, beneficiary {linkSummary.markerCounts.beneficiary},
            receiver {linkSummary.markerCounts.receiver}.
          </div>
        ) : null}
      </section>
    </div>
  );
}
