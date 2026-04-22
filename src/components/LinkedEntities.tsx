import { type ScamCase } from "@/lib/types";

interface LinkedEntitiesProps {
  caseItem: ScamCase;
}

interface DiagramNode {
  id: string;
  label: string;
  value: string;
  x: number;
  y: number;
  center?: boolean;
}

export function LinkedEntities({ caseItem }: LinkedEntitiesProps) {
  const nodes: DiagramNode[] = [
    {
      id: "receiver",
      label: "Receiving account",
      value: caseItem.receivingAccountId,
      x: 50,
      y: 50,
      center: true,
    },
    {
      id: "sender",
      label: "Sender account",
      value: caseItem.victimAccountId,
      x: 16,
      y: 18,
    },
    {
      id: "phone",
      label: "Phone",
      value: caseItem.phone,
      x: 84,
      y: 18,
    },
    {
      id: "email",
      label: "Email",
      value: caseItem.email,
      x: 14,
      y: 78,
    },
    {
      id: "device",
      label: "Device",
      value: caseItem.deviceId,
      x: 84,
      y: 78,
    },
    {
      id: "beneficiary",
      label: "Beneficiary",
      value: caseItem.beneficiaryName,
      x: 50,
      y: 15,
    },
    {
      id: "institution",
      label: "Receiving institution",
      value: caseItem.receivingInstitution,
      x: 50,
      y: 86,
    },
  ];

  const center = nodes.find((node) => node.center);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-900">Linked entities</h3>
      <p className="mt-2 text-sm text-slate-600">
        Entity graph for rapid triage of account, identity, and channel overlaps.
      </p>

      <div className="mt-5 grid gap-2 md:hidden">
        {nodes.map((node) => (
          <article
            key={node.id}
            className={`rounded-xl border px-3 py-2 text-xs ${
              node.center
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-slate-50 text-slate-700"
            }`}
          >
            <p className="uppercase tracking-[0.1em] text-[10px] text-slate-500">{node.label}</p>
            <p className="mt-1 break-words font-medium">{node.value}</p>
          </article>
        ))}
      </div>

      <div className="relative mt-5 hidden h-[360px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 md:block">
        <svg className="absolute inset-0 h-full w-full">
          {center
            ? nodes
                .filter((node) => node.id !== center.id)
                .map((node) => (
                  <line
                    key={`line-${node.id}`}
                    x1={`${center.x}%`}
                    y1={`${center.y}%`}
                    x2={`${node.x}%`}
                    y2={`${node.y}%`}
                    stroke="rgba(59, 130, 246, 0.35)"
                    strokeWidth="1.8"
                    strokeDasharray="5 5"
                  />
                ))
            : null}
        </svg>

        {nodes.map((node) => (
          <article
            key={node.id}
            className={`absolute w-44 -translate-x-1/2 -translate-y-1/2 rounded-xl border px-3 py-2 text-xs shadow-sm ${
              node.center
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-white text-slate-700"
            }`}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
          >
            <p className="uppercase tracking-[0.1em] text-[10px] text-slate-500">{node.label}</p>
            <p className="mt-1 break-words font-medium">{node.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
