import { getRiskBand } from "@/lib/helpers";

import { RiskBadge } from "@/components/RiskBadge";

interface RiskScoreCardProps {
  title: string;
  score: number;
  summary: string;
  reasons: string[];
}

function barTone(score: number): string {
  if (score >= 85) {
    return "from-red-400 to-rose-500";
  }

  if (score >= 70) {
    return "from-orange-400 to-amber-500";
  }

  if (score >= 45) {
    return "from-amber-300 to-yellow-500";
  }

  return "from-emerald-300 to-teal-500";
}

export function RiskScoreCard({ title, score, summary, reasons }: RiskScoreCardProps) {
  const riskBand = getRiskBand(score);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm uppercase tracking-[0.12em] text-slate-500">{title}</h3>
        <RiskBadge band={riskBand} />
      </div>
      <p className="mt-3 text-3xl font-semibold text-slate-900">{score}</p>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barTone(score)} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">{summary}</p>

      <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
        <summary className="cursor-pointer text-sm font-semibold text-blue-700">Why this score?</summary>
        <ul className="mt-2 space-y-2 text-sm text-slate-600">
          {reasons.length === 0 ? (
            <li>Signals are weakly distributed; score reflects baseline risk only.</li>
          ) : (
            reasons.map((reason) => <li key={reason}>{reason}</li>)
          )}
        </ul>
      </details>
    </article>
  );
}
