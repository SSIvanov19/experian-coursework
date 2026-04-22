import {
  type ComplaintType,
  type NetworkLinkSummary,
  type RiskBand,
  type ScamCase,
  type ScamCaseDraft,
} from "@/lib/types";

const currencyFormatter = new Intl.NumberFormat("bg-BG", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const compactNumberFormatter = new Intl.NumberFormat("bg-BG", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const compactCurrencyFormatter = new Intl.NumberFormat("bg-BG", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1,
});

const dateTimeFormatter = new Intl.DateTimeFormat("bg-BG", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundScore(value: number): number {
  return Math.round(clamp(value, 0, 100));
}

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatCompactNumber(value: number): string {
  return compactNumberFormatter.format(value);
}

export function formatCompactCurrency(value: number): string {
  return compactCurrencyFormatter.format(value);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return dateTimeFormatter.format(date);
}

export function formatDateInputValue(value: Date): string {
  const localOffset = value.getTimezoneOffset();
  const localDate = new Date(value.getTime() - localOffset * 60_000);
  return localDate.toISOString().slice(0, 16);
}

export function createCaseId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SSX-${ts}-${rand}`;
}

export function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeEntity(value: string): string {
  return normalizeToken(value).replace(/\s+/g, " ");
}

export function getRiskBand(score: number): RiskBand {
  if (score >= 85) {
    return "Critical";
  }

  if (score >= 70) {
    return "High";
  }

  if (score >= 45) {
    return "Medium";
  }

  return "Low";
}

export function getRiskTone(band: RiskBand): string {
  switch (band) {
    case "Critical":
      return "text-red-700 bg-red-50 border-red-200";
    case "High":
      return "text-orange-700 bg-orange-50 border-orange-200";
    case "Medium":
      return "text-amber-700 bg-amber-50 border-amber-200";
    default:
      return "text-emerald-700 bg-emerald-50 border-emerald-200";
  }
}

export function calculateOverallRisk(caseItem: {
  appScamLikelihood: number;
  muleLikelihood: number;
  repeatPatternConfidence: number;
  receivingRiskConcentration: number;
}): number {
  return roundScore(
    caseItem.appScamLikelihood * 0.35 +
      caseItem.muleLikelihood * 0.3 +
      caseItem.repeatPatternConfidence * 0.2 +
      caseItem.receivingRiskConcentration * 0.15,
  );
}

export function getKeywordHits(
  content: string,
  keywords: readonly string[],
): string[] {
  const normalized = normalizeToken(content);
  return keywords.filter((word) => normalized.includes(word));
}

export function inferClusterTypeFromText(content: string): ComplaintType | null {
  const normalized = normalizeToken(content);

  if (
    ["investment", "crypto", "trading", "returns", "wallet"].some((word) =>
      normalized.includes(word),
    )
  ) {
    return "Investment";
  }

  if (["love", "relationship", "romance", "partner"].some((word) => normalized.includes(word))) {
    return "Romance";
  }

  if (
    ["impersonat", "police", "officer", "fraud team", "law enforcement"].some((word) =>
      normalized.includes(word),
    )
  ) {
    return "Impersonation";
  }

  if (["invoice", "supplier", "payment due", "accounts team"].some((word) => normalized.includes(word))) {
    return "Invoice";
  }

  if (["marketplace", "purchase", "seller", "buyer"].some((word) => normalized.includes(word))) {
    return "Purchase";
  }

  return null;
}

export function getCaseLinkSummary(
  selectedCase: ScamCase,
  allCases: ScamCase[],
): NetworkLinkSummary {
  const linkedIds = new Set<string>();
  const markers = {
    phone: 0,
    email: 0,
    device: 0,
    beneficiary: 0,
    receiver: 0,
  };

  const phone = normalizeEntity(selectedCase.phone);
  const email = normalizeEntity(selectedCase.email);
  const device = normalizeEntity(selectedCase.deviceId);
  const beneficiary = normalizeEntity(selectedCase.beneficiaryName);
  const receiver = normalizeEntity(selectedCase.receivingAccountId);

  for (const candidate of allCases) {
    if (candidate.id === selectedCase.id) {
      continue;
    }

    let linked = false;

    if (normalizeEntity(candidate.phone) === phone) {
      markers.phone += 1;
      linked = true;
    }

    if (normalizeEntity(candidate.email) === email) {
      markers.email += 1;
      linked = true;
    }

    if (normalizeEntity(candidate.deviceId) === device) {
      markers.device += 1;
      linked = true;
    }

    if (normalizeEntity(candidate.beneficiaryName) === beneficiary) {
      markers.beneficiary += 1;
      linked = true;
    }

    if (normalizeEntity(candidate.receivingAccountId) === receiver) {
      markers.receiver += 1;
      linked = true;
    }

    if (linked) {
      linkedIds.add(candidate.id);
    }
  }

  return {
    linkedCaseIds: Array.from(linkedIds),
    markerCounts: markers,
  };
}

export function createCaseDraftDefaults(): ScamCaseDraft {
  const now = new Date();

  return {
    sendingInstitution: "Albion National Bank",
    receivingInstitution: "Meridian Retail Bank",
    victimAccountId: "ANB-1122-7781",
    receivingAccountId: "MRB-9900-7712",
    amount: 4250,
    timestamp: formatDateInputValue(now),
    paymentRail: "Faster Payments",
    complaintType: "Impersonation",
    beneficiaryName: "Daniel Mercer",
    phone: "+44 7700 900321",
    email: "daniel.mercer.support@protonmail.com",
    deviceId: "DEV-9A2F-4431",
    ipAddress: "185.91.44.208",
    victimStatement:
      "Caller claimed to be from the fraud team and asked me to move funds immediately to protect my account.",
    analystNotes:
      "Victim reports urgency language and scripted reassurance. Beneficiary not known to victim.",
  };
}

export function sumBy<T>(items: T[], picker: (item: T) => number): number {
  return items.reduce((total, item) => total + picker(item), 0);
}
