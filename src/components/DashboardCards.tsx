import { formatCurrency } from "@/lib/helpers";
import { type DashboardMetrics } from "@/lib/types";

interface DashboardCardsProps {
  metrics: DashboardMetrics;
}

export function DashboardCards({ metrics }: DashboardCardsProps) {
  const cards = [
    {
      label: "Open cases",
      value: metrics.openCases.toLocaleString("en-GB"),
      tone: "border-slate-200 bg-white",
    },
    {
      label: "High-risk cases",
      value: metrics.highRiskCases.toLocaleString("en-GB"),
      tone: "border-orange-200 bg-orange-50",
    },
    {
      label: "Linked scam clusters",
      value: metrics.linkedScamClusters.toLocaleString("en-GB"),
      tone: "border-blue-200 bg-blue-50",
    },
    {
      label: "Estimated prevented losses",
      value: formatCurrency(metrics.estimatedPreventedLosses),
      tone: "border-emerald-200 bg-emerald-50",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 ${card.tone}`}
        >
          <p className="text-sm uppercase tracking-[0.14em] text-slate-500">{card.label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{card.value}</p>
        </article>
      ))}
    </section>
  );
}
