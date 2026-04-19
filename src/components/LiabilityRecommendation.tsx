import { type LiabilitySuggestion } from "@/lib/types";

interface LiabilityRecommendationProps {
  suggestion: LiabilitySuggestion;
  appRisk: number;
  muleRisk: number;
  receivingRisk: number;
}

function toneForSuggestion(suggestion: LiabilitySuggestion): string {
  switch (suggestion) {
    case "Likely sender-side miss":
      return "border-amber-200 bg-amber-50";
    case "Likely receiver-side miss":
      return "border-blue-200 bg-blue-50";
    case "Likely shared failure":
      return "border-rose-200 bg-rose-50";
    default:
      return "border-slate-200 bg-slate-50";
  }
}

export function LiabilityRecommendation({
  suggestion,
  appRisk,
  muleRisk,
  receivingRisk,
}: LiabilityRecommendationProps) {
  return (
    <section className={`rounded-2xl border p-5 shadow-sm ${toneForSuggestion(suggestion)}`}>
      <h3 className="text-lg font-semibold text-slate-900">Shared liability recommendation</h3>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{suggestion}</p>
      <p className="mt-2 text-sm text-slate-600">
        Attribution balances sender-side APP signals ({appRisk}), mule behavior ({muleRisk}), and
        receiving concentration ({receivingRisk}).
      </p>
    </section>
  );
}
