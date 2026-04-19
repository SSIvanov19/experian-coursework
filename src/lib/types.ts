export const COMPLAINT_TYPES = [
  "Impersonation",
  "Romance",
  "Investment",
  "Purchase",
  "Invoice",
  "Other",
] as const;

export const PAYMENT_RAILS = [
  "Faster Payments",
  "CHAPS",
  "BACS",
  "SWIFT",
  "Card Transfer",
  "Crypto Transfer",
] as const;

export const LIABILITY_SUGGESTIONS = [
  "Likely sender-side miss",
  "Likely receiver-side miss",
  "Likely shared failure",
  "Low-confidence attribution",
] as const;

export const RECOMMENDED_ACTIONS = [
  "Reimburse now",
  "Escalate for investigation",
  "Notify receiving institution",
  "Freeze/flag recipient account",
  "Send recovery request",
  "Add pattern to watchlist",
] as const;

export type ComplaintType = (typeof COMPLAINT_TYPES)[number];
export type PaymentRail = (typeof PAYMENT_RAILS)[number];
export type LiabilitySuggestion = (typeof LIABILITY_SUGGESTIONS)[number];
export type RecommendedAction = (typeof RECOMMENDED_ACTIONS)[number];
export type RiskBand = "Low" | "Medium" | "High" | "Critical";

export interface ScamCaseDraft {
  sendingInstitution: string;
  receivingInstitution: string;
  victimAccountId: string;
  receivingAccountId: string;
  amount: number;
  timestamp: string;
  paymentRail: PaymentRail;
  complaintType: ComplaintType;
  beneficiaryName: string;
  phone: string;
  email: string;
  deviceId: string;
  ipAddress: string;
  victimStatement: string;
  analystNotes: string;
}

export interface ScoringOutcome {
  appScamLikelihood: number;
  muleLikelihood: number;
  repeatPatternConfidence: number;
  receivingRiskConcentration: number;
  overallRisk: number;
  riskBand: RiskBand;
  relatedCaseCount: number;
  relatedSignals: string[];
  likelyClusterType: string;
  recommendedActions: RecommendedAction[];
  liabilitySuggestion: LiabilitySuggestion;
  scoreExplanation: string;
  scoreReasons: string[];
  estimatedRecoverableAmount: number;
}

export interface ScamCase extends ScamCaseDraft, ScoringOutcome {
  id: string;
  createdAt: string;
}

export interface DashboardMetrics {
  openCases: number;
  highRiskCases: number;
  linkedScamClusters: number;
  estimatedPreventedLosses: number;
}

export interface CasesByBand {
  band: RiskBand;
  count: number;
}

export interface TopScamType {
  type: ComplaintType;
  count: number;
  volume: number;
}

export interface TopInstitution {
  institution: string;
  linkedCases: number;
}

export interface MarkerMetric {
  marker: string;
  count: number;
}

export interface InsightsMetrics {
  totalScamVolume: number;
  estimatedReimbursedLosses: number;
  topScamTypes: TopScamType[];
  topLinkedInstitutions: TopInstitution[];
  mostReusedEntityMarkers: MarkerMetric[];
  casesByRiskBand: CasesByBand[];
}

export interface NetworkLinkSummary {
  linkedCaseIds: string[];
  markerCounts: {
    phone: number;
    email: number;
    device: number;
    beneficiary: number;
    receiver: number;
  };
}
