import {
  calculateOverallRisk,
  clamp,
  getKeywordHits,
  getRiskBand,
  inferClusterTypeFromText,
  normalizeEntity,
  roundScore,
} from "@/lib/helpers";
import {
  type ComplaintType,
  type LiabilitySuggestion,
  type RecommendedAction,
  type ScamCase,
  type ScamCaseDraft,
  type ScoringOutcome,
} from "@/lib/types";

const complaintBaseline: Record<ComplaintType, number> = {
  Impersonation: 47,
  Romance: 54,
  Investment: 58,
  Purchase: 38,
  Invoice: 43,
  Other: 34,
};

const urgencyKeywords = [
  "urgent",
  "immediately",
  "asap",
  "right now",
  "today only",
  "final warning",
] as const;

const investmentKeywords = [
  "investment",
  "crypto",
  "wallet",
  "trading",
  "returns",
  "portfolio",
  "bitcoin",
] as const;

const romanceKeywords = [
  "love",
  "partner",
  "relationship",
  "romance",
  "soulmate",
] as const;

const authorityKeywords = [
  "police",
  "officer",
  "law enforcement",
  "fraud team",
  "security desk",
  "investigation",
] as const;

const allSuspicionKeywords = [
  ...urgencyKeywords,
  ...investmentKeywords,
  ...romanceKeywords,
  ...authorityKeywords,
] as const;

interface RelatedCounts {
  matchingPhone: number;
  matchingEmail: number;
  matchingDevice: number;
  matchingBeneficiary: number;
  matchingReceiver: number;
  matchingReceivingInstitution: number;
  relatedCases: ScamCase[];
}

function getRelatedCounts(draft: ScamCaseDraft, existingCases: ScamCase[]): RelatedCounts {
  const phone = normalizeEntity(draft.phone);
  const email = normalizeEntity(draft.email);
  const device = normalizeEntity(draft.deviceId);
  const beneficiary = normalizeEntity(draft.beneficiaryName);
  const receiver = normalizeEntity(draft.receivingAccountId);
  const receivingInstitution = normalizeEntity(draft.receivingInstitution);

  const relatedCases = existingCases.filter((item) => {
    return (
      normalizeEntity(item.phone) === phone ||
      normalizeEntity(item.email) === email ||
      normalizeEntity(item.deviceId) === device ||
      normalizeEntity(item.beneficiaryName) === beneficiary ||
      normalizeEntity(item.receivingAccountId) === receiver
    );
  });

  return {
    matchingPhone: existingCases.filter((item) => normalizeEntity(item.phone) === phone).length,
    matchingEmail: existingCases.filter((item) => normalizeEntity(item.email) === email).length,
    matchingDevice: existingCases.filter((item) => normalizeEntity(item.deviceId) === device).length,
    matchingBeneficiary: existingCases.filter(
      (item) => normalizeEntity(item.beneficiaryName) === beneficiary,
    ).length,
    matchingReceiver: existingCases.filter(
      (item) => normalizeEntity(item.receivingAccountId) === receiver,
    ).length,
    matchingReceivingInstitution: existingCases.filter(
      (item) => normalizeEntity(item.receivingInstitution) === receivingInstitution,
    ).length,
    relatedCases,
  };
}

function amountRiskBoost(amount: number): {
  app: number;
  mule: number;
  repeat: number;
} {
  if (amount >= 75_000) {
    return { app: 23, mule: 19, repeat: 9 };
  }

  if (amount >= 30_000) {
    return { app: 17, mule: 14, repeat: 7 };
  }

  if (amount >= 10_000) {
    return { app: 11, mule: 9, repeat: 4 };
  }

  if (amount >= 3_000) {
    return { app: 7, mule: 5, repeat: 2 };
  }

  return { app: 3, mule: 2, repeat: 1 };
}

function getLiabilitySuggestion(
  appRisk: number,
  muleRisk: number,
  receivingRisk: number,
): LiabilitySuggestion {
  if (appRisk >= 72 && muleRisk < 60) {
    return "Likely sender-side miss";
  }

  if (muleRisk >= 72 && receivingRisk >= 68) {
    return "Likely receiver-side miss";
  }

  if (appRisk >= 65 && muleRisk >= 65) {
    return "Likely shared failure";
  }

  return "Low-confidence attribution";
}

function getRecommendedActions(params: {
  appRisk: number;
  muleRisk: number;
  repeatRisk: number;
  receivingRisk: number;
  relatedCaseCount: number;
}): RecommendedAction[] {
  const actions = new Set<RecommendedAction>();

  actions.add("Escalate for investigation");

  if (params.appRisk >= 70) {
    actions.add("Reimburse now");
  }

  if (params.muleRisk >= 65 || params.receivingRisk >= 65) {
    actions.add("Freeze/flag recipient account");
    actions.add("Notify receiving institution");
  }

  if (params.relatedCaseCount >= 2 || params.repeatRisk >= 60) {
    actions.add("Add pattern to watchlist");
  }

  if (params.appRisk >= 55 || params.relatedCaseCount >= 1) {
    actions.add("Send recovery request");
  }

  if (params.relatedCaseCount >= 3) {
    actions.add("Notify receiving institution");
  }

  return Array.from(actions);
}

export function calculateMockRiskOutputs(
  draft: ScamCaseDraft,
  existingCases: ScamCase[],
): ScoringOutcome {
  const related = getRelatedCounts(draft, existingCases);
  const amountBoost = amountRiskBoost(draft.amount);
  const narrative = `${draft.victimStatement} ${draft.analystNotes}`;

  const keywordHits = getKeywordHits(narrative, allSuspicionKeywords);
  const urgencyHits = getKeywordHits(narrative, urgencyKeywords);
  const investmentHits = getKeywordHits(narrative, investmentKeywords);
  const romanceHits = getKeywordHits(narrative, romanceKeywords);
  const authorityHits = getKeywordHits(narrative, authorityKeywords);

  const reasons: string[] = [];

  let appRisk = complaintBaseline[draft.complaintType] + amountBoost.app;
  let muleRisk = 27 + amountBoost.mule;
  let repeatRisk = 18 + amountBoost.repeat;
  let receivingRisk = 20;

  if (keywordHits.length > 0) {
    const keywordBoost = clamp(keywordHits.length * 2.8, 2, 18);
    appRisk += keywordBoost;
    repeatRisk += Math.min(8, keywordBoost * 0.35);
    reasons.push(`Narrative contains ${keywordHits.length} known scam language indicators.`);
  }

  if (urgencyHits.length > 0) {
    appRisk += 6;
    reasons.push("Urgency cues suggest social engineering pressure.");
  }

  if (investmentHits.length > 0 && draft.complaintType !== "Investment") {
    appRisk += 5;
    reasons.push("Investment-related terms are present despite a different complaint label.");
  }

  if (romanceHits.length > 0 && draft.complaintType !== "Romance") {
    appRisk += 4;
    reasons.push("Relationship language indicates potential trust-grooming behavior.");
  }

  if (authorityHits.length > 0) {
    appRisk += 5;
    reasons.push("Authority impersonation terms increase APP scam probability.");
  }

  const beneficiaryParts = normalizeEntity(draft.beneficiaryName).split(" ");
  if (beneficiaryParts.length <= 1 || draft.beneficiaryName.toLowerCase().includes("services")) {
    muleRisk += 8;
    appRisk += 3;
    reasons.push("Beneficiary naming pattern appears generic or low-trust.");
  }

  if (related.matchingReceiver > 0) {
    muleRisk += clamp(related.matchingReceiver * 11, 8, 34);
    receivingRisk += clamp(related.matchingReceiver * 13, 8, 36);
    repeatRisk += clamp(related.matchingReceiver * 8, 4, 25);
    reasons.push(
      `Receiving account already appears in ${related.matchingReceiver} prior report(s).`,
    );
  }

  if (related.matchingDevice > 0) {
    repeatRisk += clamp(related.matchingDevice * 14, 6, 35);
    muleRisk += clamp(related.matchingDevice * 6, 4, 20);
    reasons.push(`Device fingerprint reused across ${related.matchingDevice} related case(s).`);
  }

  if (related.matchingPhone > 0) {
    repeatRisk += clamp(related.matchingPhone * 9, 5, 22);
    appRisk += clamp(related.matchingPhone * 4, 3, 12);
    reasons.push(`Contact number has prior scam exposure in ${related.matchingPhone} case(s).`);
  }

  if (related.matchingEmail > 0) {
    repeatRisk += clamp(related.matchingEmail * 10, 5, 24);
    appRisk += clamp(related.matchingEmail * 3, 2, 10);
    reasons.push(`Email identifier is linked to ${related.matchingEmail} previous report(s).`);
  }

  if (related.matchingBeneficiary > 0) {
    muleRisk += clamp(related.matchingBeneficiary * 8, 4, 24);
    repeatRisk += clamp(related.matchingBeneficiary * 7, 3, 18);
    reasons.push(`Beneficiary appears across ${related.matchingBeneficiary} connected case(s).`);
  }

  if (related.matchingReceivingInstitution > 0) {
    receivingRisk += clamp(related.matchingReceivingInstitution * 8, 4, 28);
    muleRisk += clamp(related.matchingReceivingInstitution * 3, 2, 12);
    reasons.push(
      `Receiving institution is repeatedly associated with similar alerts (${related.matchingReceivingInstitution}).`,
    );
  }

  const inferredCluster = inferClusterTypeFromText(narrative);
  const likelyClusterType = inferredCluster ?? draft.complaintType;

  if (inferredCluster && inferredCluster !== draft.complaintType) {
    repeatRisk += 6;
    reasons.push(`Narrative resembles ${inferredCluster.toLowerCase()} scam cluster tactics.`);
  }

  appRisk = roundScore(appRisk);
  muleRisk = roundScore(muleRisk);
  repeatRisk = roundScore(repeatRisk);
  receivingRisk = roundScore(receivingRisk);

  const overallRisk = calculateOverallRisk({
    appScamLikelihood: appRisk,
    muleLikelihood: muleRisk,
    repeatPatternConfidence: repeatRisk,
    receivingRiskConcentration: receivingRisk,
  });

  const riskBand = getRiskBand(overallRisk);
  const relatedCaseCount = related.relatedCases.length;

  const relatedSignals = [
    `${Math.max(relatedCaseCount, 1)} similar case${relatedCaseCount === 1 ? "" : "s"} in last 30 days`,
    `Same receiving institution seen in ${Math.max(related.matchingReceivingInstitution, 1)} related report${related.matchingReceivingInstitution === 1 ? "" : "s"}`,
    `Device fingerprint reused in ${Math.max(related.matchingDevice, 1)} scam case${related.matchingDevice === 1 ? "" : "s"}`,
    `Pattern resembles ${likelyClusterType.toLowerCase()} scam cluster`,
  ];

  const recommendedActions = getRecommendedActions({
    appRisk,
    muleRisk,
    repeatRisk,
    receivingRisk,
    relatedCaseCount,
  });

  const liabilitySuggestion = getLiabilitySuggestion(appRisk, muleRisk, receivingRisk);

  const estimatedRecoverableAmount = Math.round(
    draft.amount * clamp((appRisk + muleRisk + repeatRisk) / 260, 0.22, 0.84),
  );

  const explanation = `This case is flagged as ${riskBand.toLowerCase()} risk because APP signals (${appRisk}) and mule indicators (${muleRisk}) are reinforced by repeat-pattern evidence (${repeatRisk}). Receiving-side concentration is ${receivingRisk}, with linked entities across ${relatedCaseCount} related case${relatedCaseCount === 1 ? "" : "s"}.`;

  return {
    appScamLikelihood: appRisk,
    muleLikelihood: muleRisk,
    repeatPatternConfidence: repeatRisk,
    receivingRiskConcentration: receivingRisk,
    overallRisk,
    riskBand,
    relatedCaseCount,
    relatedSignals,
    likelyClusterType,
    recommendedActions,
    liabilitySuggestion,
    scoreExplanation: explanation,
    scoreReasons: reasons.slice(0, 6),
    estimatedRecoverableAmount,
  };
}
