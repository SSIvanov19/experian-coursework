"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { RiskBadge } from "@/components/RiskBadge";
import { formatCurrency, formatDateTime, getCaseLinkSummary } from "@/lib/helpers";
import { getInsightsMetrics, useScamCases } from "@/lib/session-store";
import { COMPLAINT_TYPES, type RiskBand } from "@/lib/types";

const riskOptions: Array<RiskBand | "All"> = ["All", "Critical", "High", "Medium", "Low"];

export default function NetworkPage() {
  const cases = useScamCases();

  const [query, setQuery] = useState("");
  const [complaintFilter, setComplaintFilter] =
    useState<(typeof COMPLAINT_TYPES)[number] | "All">("All");
  const [institutionFilter, setInstitutionFilter] = useState("All");
  const [riskFilter, setRiskFilter] = useState<RiskBand | "All">("All");

  const institutions = useMemo(
    () => ["All", ...Array.from(new Set(cases.map((item) => item.receivingInstitution))).sort()],
    [cases],
  );

  const filteredCases = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return cases.filter((item) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [item.id, item.beneficiaryName, item.phone, item.email, item.receivingAccountId]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesType = complaintFilter === "All" || item.complaintType === complaintFilter;
      const matchesInstitution =
        institutionFilter === "All" || item.receivingInstitution === institutionFilter;
      const matchesRisk = riskFilter === "All" || item.riskBand === riskFilter;

      return matchesQuery && matchesType && matchesInstitution && matchesRisk;
    });
  }, [cases, complaintFilter, institutionFilter, query, riskFilter]);

  const markerMetrics = getInsightsMetrics(cases).mostReusedEntityMarkers.slice(0, 5);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Cross-case mapping</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Network View</h2>
        <p className="mt-3 max-w-3xl text-slate-600">
          Explore case links through shared phone, email, device, beneficiary, and receiving-account
          markers. Filter by complaint type, institution, and risk severity.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search entity or case"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
          />
          <select
            value={complaintFilter}
            onChange={(event) =>
              setComplaintFilter(event.target.value as (typeof COMPLAINT_TYPES)[number] | "All")
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
          >
            <option value="All">Complaint: All</option>
            {COMPLAINT_TYPES.map((type) => (
              <option key={type} value={type}>
                Complaint: {type}
              </option>
            ))}
          </select>
          <select
            value={institutionFilter}
            onChange={(event) => setInstitutionFilter(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
          >
            {institutions.map((institution) => (
              <option key={institution} value={institution}>
                Receiving institution: {institution}
              </option>
            ))}
          </select>
          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value as RiskBand | "All")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
          >
            {riskOptions.map((option) => (
              <option key={option} value={option}>
                Risk: {option}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-4">
          {filteredCases.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-slate-600">
              No cases match current network filters.
            </div>
          ) : (
            filteredCases.map((item) => {
              const links = getCaseLinkSummary(item, cases);

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-500">{item.id}</p>
                      <h3 className="text-lg font-semibold text-slate-900">{item.beneficiaryName}</h3>
                    </div>
                    <RiskBadge band={item.riskBand} />
                  </div>

                  <div className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
                    <p>Type: {item.complaintType}</p>
                    <p>Amount: {formatCurrency(item.amount)}</p>
                    <p>Receiving institution: {item.receivingInstitution}</p>
                    <p>Created: {formatDateTime(item.createdAt)}</p>
                  </div>

                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    Linked cases: {links.linkedCaseIds.length} | marker overlap to phone {links.markerCounts.phone},
                    email {links.markerCounts.email}, device {links.markerCounts.device}, beneficiary {links.markerCounts.beneficiary},
                    receiver {links.markerCounts.receiver}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Link
                      href={`/cases/${item.id}`}
                      className="rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      Open case detail
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Most reused markers</h3>
          <p className="mt-2 text-sm text-slate-600">
            Shared entities with highest recurrence in the active session dataset.
          </p>

          <div className="mt-4 space-y-2">
            {markerMetrics.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 px-3 py-3 text-sm text-slate-600">
                No repeated markers yet.
              </p>
            ) : (
              markerMetrics.map((metric) => (
                <article
                  key={metric.marker}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <p className="truncate text-sm font-medium text-slate-900">{metric.marker}</p>
                  <p className="text-xs text-slate-500">Linked in {metric.count} case(s)</p>
                </article>
              ))
            )}
          </div>
        </aside>
      </section>
    </div>
  );
}
