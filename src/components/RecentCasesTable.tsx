"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { formatCurrency, formatDateTime } from "@/lib/helpers";
import { COMPLAINT_TYPES, type RiskBand, type ScamCase } from "@/lib/types";

import { RiskBadge } from "@/components/RiskBadge";

interface RecentCasesTableProps {
  cases: ScamCase[];
}

const riskOptions: Array<RiskBand | "All"> = ["All", "Critical", "High", "Medium", "Low"];

export function RecentCasesTable({ cases }: RecentCasesTableProps) {
  const [query, setQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskBand | "All">("All");
  const [complaintFilter, setComplaintFilter] = useState<(typeof COMPLAINT_TYPES)[number] | "All">(
    "All",
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return cases
      .filter((item) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          [
            item.id,
            item.sendingInstitution,
            item.receivingInstitution,
            item.beneficiaryName,
            item.receivingAccountId,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery);

        const matchesRisk = riskFilter === "All" || item.riskBand === riskFilter;
        const matchesComplaint =
          complaintFilter === "All" || item.complaintType === complaintFilter;

        return matchesQuery && matchesRisk && matchesComplaint;
      })
      .slice(0, 10);
  }, [cases, complaintFilter, query, riskFilter]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Recent scam cases</h3>
          <p className="text-sm text-slate-600">Search by case, institution, beneficiary, or receiving account.</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search cases"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
          />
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
          <select
            value={complaintFilter}
            onChange={(event) =>
              setComplaintFilter(event.target.value as (typeof COMPLAINT_TYPES)[number] | "All")
            }
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-400"
          >
            <option value="All">Type: All</option>
            {COMPLAINT_TYPES.map((type) => (
              <option key={type} value={type}>
                Type: {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-600">
          No cases match the selected filters.
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-3 lg:hidden">
            {filtered.map((item) => (
              <article key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{item.id}</p>
                  <RiskBadge band={item.riskBand} />
                </div>
                <p className="mt-1 text-sm text-slate-600">{item.complaintType}</p>
                <p className="mt-2 text-sm text-slate-600">{item.sendingInstitution}</p>
                <div className="mt-2 grid gap-1 text-sm">
                  <p className="font-medium text-rose-700">{formatCurrency(item.amount)}</p>
                  <p className="text-slate-500">Linked cases: {item.relatedCaseCount}</p>
                  <p className="text-slate-500">{formatDateTime(item.createdAt)}</p>
                </div>
                <Link
                  href={`/cases/${item.id}`}
                  className="mt-3 inline-flex rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  Open case
                </Link>
              </article>
            ))}
          </div>

          <div className="mt-4 hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-[0.12em] text-slate-500">
                  <th className="py-3 pr-3">Case</th>
                  <th className="py-3 pr-3">Type</th>
                  <th className="py-3 pr-3">Sending institution</th>
                  <th className="py-3 pr-3">Amount</th>
                  <th className="py-3 pr-3">Risk</th>
                  <th className="py-3 pr-3">Linked cases</th>
                  <th className="py-3 pr-3">Created</th>
                  <th className="py-3 pr-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-t border-slate-200 text-slate-900">
                    <td className="py-3 pr-3 font-medium">{item.id}</td>
                    <td className="py-3 pr-3 text-slate-600">{item.complaintType}</td>
                    <td className="py-3 pr-3 text-slate-600">{item.sendingInstitution}</td>
                    <td className="py-3 pr-3 font-medium text-rose-700">{formatCurrency(item.amount)}</td>
                    <td className="py-3 pr-3">
                      <RiskBadge band={item.riskBand} />
                    </td>
                    <td className="py-3 pr-3 text-slate-600">{item.relatedCaseCount}</td>
                    <td className="py-3 pr-3 text-slate-500">{formatDateTime(item.createdAt)}</td>
                    <td className="py-3 pr-3">
                      <Link
                        href={`/cases/${item.id}`}
                        className="inline-flex rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                      >
                        Open case
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
