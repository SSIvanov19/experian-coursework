"use client";

import { useSyncExternalStore } from "react";

import { calculateOverallRisk, createCaseId, sumBy } from "@/lib/helpers";
import { buildSeedCases } from "@/lib/seed-data";
import { calculateMockRiskOutputs } from "@/lib/scoring";
import {
  type ComplaintType,
  type DashboardMetrics,
  type InsightsMetrics,
  type MarkerMetric,
  type RiskBand,
  type ScamCase,
  type ScamCaseDraft,
  type TopInstitution,
  type TopScamType,
} from "@/lib/types";

const STORAGE_KEY = "scamshield.exchange.demo.cases.v1";

let inMemoryCases: ScamCase[] | null = null;
const listeners = new Set<() => void>();

function sortCases(cases: ScamCase[]): ScamCase[] {
  return [...cases].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function safeJsonParse(payload: string | null): ScamCase[] | null {
  if (!payload) {
    return null;
  }

  try {
    const parsed = JSON.parse(payload) as unknown;

    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed as ScamCase[];
  } catch {
    return null;
  }
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.sessionStorage !== "undefined";
}

function readStorage(): ScamCase[] | null {
  if (!canUseStorage()) {
    return null;
  }

  try {
    const value = window.sessionStorage.getItem(STORAGE_KEY);
    return safeJsonParse(value);
  } catch {
    return null;
  }
}

function writeStorage(cases: ScamCase[]): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Browser privacy settings can block sessionStorage; in-memory fallback still works.
  }
}

function ensureCases(): ScamCase[] {
  if (inMemoryCases) {
    return inMemoryCases;
  }

  const fromSession = readStorage();

  if (fromSession && fromSession.length > 0) {
    inMemoryCases = sortCases(fromSession);
    return inMemoryCases;
  }

  const seeded = sortCases(buildSeedCases());
  inMemoryCases = seeded;
  writeStorage(seeded);
  return seeded;
}

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeToCaseStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAllCases(): ScamCase[] {
  return ensureCases();
}

export function getCaseById(id: string): ScamCase | undefined {
  return ensureCases().find((item) => item.id === id);
}

export function createCase(draft: ScamCaseDraft): ScamCase {
  const existing = ensureCases();
  const createdAt = new Date().toISOString();
  const scoring = calculateMockRiskOutputs(draft, existing);

  const newCase: ScamCase = {
    id: createCaseId(),
    createdAt,
    ...draft,
    ...scoring,
  };

  const nextCases = sortCases([newCase, ...existing]);
  inMemoryCases = nextCases;
  writeStorage(nextCases);
  notify();

  return newCase;
}

export function resetDemoData(): ScamCase[] {
  const seeded = sortCases(buildSeedCases());
  inMemoryCases = seeded;
  writeStorage(seeded);
  notify();
  return seeded;
}

export function useScamCases(): ScamCase[] {
  return useSyncExternalStore(subscribeToCaseStore, getAllCases, getAllCases);
}

export function getDashboardMetrics(cases: ScamCase[]): DashboardMetrics {
  const highRiskCases = cases.filter(
    (item) => item.riskBand === "High" || item.riskBand === "Critical",
  ).length;

  const clusterCounts = new Map<string, number>();
  for (const item of cases) {
    clusterCounts.set(item.likelyClusterType, (clusterCounts.get(item.likelyClusterType) ?? 0) + 1);
  }

  const linkedScamClusters = Array.from(clusterCounts.values()).filter((count) => count >= 2).length;
  const estimatedPreventedLosses = sumBy(cases, (item) => item.estimatedRecoverableAmount);

  return {
    openCases: cases.length,
    highRiskCases,
    linkedScamClusters,
    estimatedPreventedLosses,
  };
}

function toTopScamTypes(cases: ScamCase[]): TopScamType[] {
  const aggregates = new Map<ComplaintType, { count: number; volume: number }>();

  for (const caseItem of cases) {
    const existing = aggregates.get(caseItem.complaintType) ?? { count: 0, volume: 0 };
    aggregates.set(caseItem.complaintType, {
      count: existing.count + 1,
      volume: existing.volume + caseItem.amount,
    });
  }

  return Array.from(aggregates.entries())
    .map(([type, payload]) => ({ type, ...payload }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

function toTopInstitutions(cases: ScamCase[]): TopInstitution[] {
  const institutionLinks = new Map<string, number>();

  for (const caseItem of cases) {
    const concentration = calculateOverallRisk({
      appScamLikelihood: caseItem.receivingRiskConcentration,
      muleLikelihood: caseItem.muleLikelihood,
      repeatPatternConfidence: caseItem.repeatPatternConfidence,
      receivingRiskConcentration: caseItem.receivingRiskConcentration,
    });

    const weight = Math.max(1, Math.round(concentration / 25));
    institutionLinks.set(
      caseItem.receivingInstitution,
      (institutionLinks.get(caseItem.receivingInstitution) ?? 0) + weight,
    );
  }

  return Array.from(institutionLinks.entries())
    .map(([institution, linkedCases]) => ({ institution, linkedCases }))
    .sort((a, b) => b.linkedCases - a.linkedCases)
    .slice(0, 5);
}

function toMarkerMetrics(cases: ScamCase[]): MarkerMetric[] {
  const counters = new Map<string, number>();

  for (const caseItem of cases) {
    const keys = [
      `Phone: ${caseItem.phone}`,
      `Email: ${caseItem.email}`,
      `Device: ${caseItem.deviceId}`,
      `Beneficiary: ${caseItem.beneficiaryName}`,
      `Receiver: ${caseItem.receivingAccountId}`,
    ];

    for (const key of keys) {
      counters.set(key, (counters.get(key) ?? 0) + 1);
    }
  }

  return Array.from(counters.entries())
    .map(([marker, count]) => ({ marker, count }))
    .filter((item) => item.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

function toCasesByRiskBand(cases: ScamCase[]): InsightsMetrics["casesByRiskBand"] {
  const bands: RiskBand[] = ["Low", "Medium", "High", "Critical"];
  const counts = new Map<RiskBand, number>(bands.map((band) => [band, 0]));

  for (const caseItem of cases) {
    counts.set(caseItem.riskBand, (counts.get(caseItem.riskBand) ?? 0) + 1);
  }

  return bands.map((band) => ({ band, count: counts.get(band) ?? 0 }));
}

export function getInsightsMetrics(cases: ScamCase[]): InsightsMetrics {
  const totalScamVolume = sumBy(cases, (item) => item.amount);

  const estimatedReimbursedLosses = Math.round(
    sumBy(cases, (item) => {
      const reimbursementMultiplier =
        item.recommendedActions.includes("Reimburse now") || item.appScamLikelihood >= 72 ? 0.75 : 0.38;
      return item.amount * reimbursementMultiplier;
    }),
  );

  return {
    totalScamVolume,
    estimatedReimbursedLosses,
    topScamTypes: toTopScamTypes(cases),
    topLinkedInstitutions: toTopInstitutions(cases),
    mostReusedEntityMarkers: toMarkerMetrics(cases),
    casesByRiskBand: toCasesByRiskBand(cases),
  };
}
