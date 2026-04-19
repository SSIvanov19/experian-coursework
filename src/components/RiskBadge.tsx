import { getRiskTone } from "@/lib/helpers";
import { type RiskBand } from "@/lib/types";

interface RiskBadgeProps {
  band: RiskBand;
}

export function RiskBadge({ band }: RiskBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${getRiskTone(
        band,
      )}`}
    >
      {band}
    </span>
  );
}
