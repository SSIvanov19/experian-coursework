import { type ScamCase } from "@/lib/types";

interface SeenElsewherePanelProps {
  caseItem: ScamCase;
}

export function SeenElsewherePanel({ caseItem }: SeenElsewherePanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Seen elsewhere</h3>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          {caseItem.relatedCaseCount} linked
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Cross-institution evidence suggests this report is part of a broader pattern.
      </p>

      <div className="mt-4 space-y-3">
        {caseItem.relatedSignals.map((signal) => (
          <article
            key={signal}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
          >
            {signal}
          </article>
        ))}
      </div>
    </section>
  );
}
