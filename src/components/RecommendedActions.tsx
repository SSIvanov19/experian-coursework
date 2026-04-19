import { type RecommendedAction } from "@/lib/types";

interface RecommendedActionsProps {
  actions: RecommendedAction[];
}

const actionDescriptions: Record<RecommendedAction, string> = {
  "Reimburse now": "Issue provisional reimbursement to reduce customer harm and complaint escalation.",
  "Escalate for investigation": "Route to fraud operations for enhanced tracing and timeline reconstruction.",
  "Notify receiving institution": "Share indicators and request coordinated containment on receiving side.",
  "Freeze/flag recipient account": "Apply temporary account controls pending institutional review.",
  "Send recovery request": "Initiate interbank recovery flow with case package and payment references.",
  "Add pattern to watchlist": "Register markers for real-time alerts on future reports.",
};

function getActionTone(action: RecommendedAction): string {
  switch (action) {
    case "Reimburse now":
      return "border-emerald-200 bg-emerald-50";
    case "Freeze/flag recipient account":
      return "border-rose-200 bg-rose-50";
    case "Notify receiving institution":
      return "border-blue-200 bg-blue-50";
    default:
      return "border-slate-200 bg-slate-50";
  }
}

export function RecommendedActions({ actions }: RecommendedActionsProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">Recommended actions</h3>
      <p className="mt-2 text-sm text-slate-600">
        Response path based on case risk profile and observed cross-institution linkages.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {actions.map((action) => (
          <article
            key={action}
            className={`rounded-xl border px-3 py-3 text-sm transition hover:-translate-y-0.5 hover:border-slate-300 ${getActionTone(
              action,
            )}`}
          >
            <p className="font-semibold text-slate-900">{action}</p>
            <p className="mt-1 text-slate-600">{actionDescriptions[action]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
