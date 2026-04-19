import { createCaseId } from "@/lib/helpers";
import { calculateMockRiskOutputs } from "@/lib/scoring";
import { type ScamCase, type ScamCaseDraft } from "@/lib/types";

interface SeedDraft extends ScamCaseDraft {
  createdAt: string;
  id?: string;
}

const seedDrafts: SeedDraft[] = [
  {
    id: "SSX-SEED-001",
    createdAt: "2026-04-01T09:20:00.000Z",
    sendingInstitution: "Albion National Bank",
    receivingInstitution: "Meridian Retail Bank",
    victimAccountId: "ANB-7621-1198",
    receivingAccountId: "MRB-7749-2201",
    amount: 48000,
    timestamp: "2026-03-31T18:10",
    paymentRail: "Faster Payments",
    complaintType: "Investment",
    beneficiaryName: "Lunar Growth Ltd",
    phone: "+44 7700 900101",
    email: "advisor.lunar@protonmail.com",
    deviceId: "DEV-9F2A-11C0",
    ipAddress: "185.17.42.201",
    victimStatement:
      "Broker promised guaranteed crypto returns and asked for transfer immediately before market close.",
    analystNotes:
      "Victim had no prior relationship with beneficiary. Scripted urgency and investment pressure.",
  },
  {
    id: "SSX-SEED-002",
    createdAt: "2026-04-02T11:05:00.000Z",
    sendingInstitution: "Northstar Credit Union",
    receivingInstitution: "Meridian Retail Bank",
    victimAccountId: "NCU-4880-2102",
    receivingAccountId: "MRB-7749-2201",
    amount: 16200,
    timestamp: "2026-04-02T10:47",
    paymentRail: "CHAPS",
    complaintType: "Investment",
    beneficiaryName: "Lunar Growth Ltd",
    phone: "+44 7700 900101",
    email: "advisor.lunar@protonmail.com",
    deviceId: "DEV-9F2A-11C0",
    ipAddress: "185.17.42.201",
    victimStatement:
      "I was told this was the final deposit needed to unlock investment returns.",
    analystNotes:
      "Repeated device and contact markers from case SSX-SEED-001.",
  },
  {
    id: "SSX-SEED-003",
    createdAt: "2026-04-03T14:42:00.000Z",
    sendingInstitution: "Harbor Savings",
    receivingInstitution: "NovaTrust Bank",
    victimAccountId: "HSB-9012-3377",
    receivingAccountId: "NVB-5010-8820",
    amount: 7300,
    timestamp: "2026-04-03T14:03",
    paymentRail: "Faster Payments",
    complaintType: "Romance",
    beneficiaryName: "Daniel Kline",
    phone: "+44 7700 900442",
    email: "daniel.kline.travel@outlookmail.co.uk",
    deviceId: "DEV-7K4D-210A",
    ipAddress: "102.67.14.38",
    victimStatement:
      "Partner asked for urgent travel funds and promised repayment after landing.",
    analystNotes:
      "Victim reported relationship pressure and emotional manipulation.",
  },
  {
    id: "SSX-SEED-004",
    createdAt: "2026-04-04T08:19:00.000Z",
    sendingInstitution: "Albion National Bank",
    receivingInstitution: "Crownline Payments",
    victimAccountId: "ANB-5501-0983",
    receivingAccountId: "CRP-2200-7702",
    amount: 12650,
    timestamp: "2026-04-04T07:55",
    paymentRail: "Faster Payments",
    complaintType: "Impersonation",
    beneficiaryName: "Case Resolution Services",
    phone: "+44 7700 900778",
    email: "secure.team.notice@mailbox.org",
    deviceId: "DEV-1P9L-403X",
    ipAddress: "91.188.119.203",
    victimStatement:
      "Caller said they were from police fraud desk and asked me to move money to a safe account immediately.",
    analystNotes:
      "Classic law enforcement impersonation script.",
  },
  {
    id: "SSX-SEED-005",
    createdAt: "2026-04-06T16:30:00.000Z",
    sendingInstitution: "Beacon Mutual Bank",
    receivingInstitution: "Crownline Payments",
    victimAccountId: "BMB-1188-7654",
    receivingAccountId: "CRP-2200-7702",
    amount: 9500,
    timestamp: "2026-04-06T16:01",
    paymentRail: "BACS",
    complaintType: "Impersonation",
    beneficiaryName: "Case Resolution Services",
    phone: "+44 7700 900778",
    email: "secure.team.notice@mailbox.org",
    deviceId: "DEV-1P9L-403X",
    ipAddress: "91.188.119.203",
    victimStatement:
      "Received final warning from fraud officer and was told to transfer now to prevent account seizure.",
    analystNotes:
      "Near-identical script and artifacts to prior Crownline case.",
  },
  {
    id: "SSX-SEED-006",
    createdAt: "2026-04-08T10:54:00.000Z",
    sendingInstitution: "Northstar Credit Union",
    receivingInstitution: "Meridian Retail Bank",
    victimAccountId: "NCU-3376-4491",
    receivingAccountId: "MRB-7749-2201",
    amount: 22000,
    timestamp: "2026-04-08T10:21",
    paymentRail: "CHAPS",
    complaintType: "Investment",
    beneficiaryName: "Lunar Growth Ltd",
    phone: "+44 7700 900101",
    email: "advisor.lunar@protonmail.com",
    deviceId: "DEV-9F2A-11C0",
    ipAddress: "185.17.42.201",
    victimStatement:
      "Advisor insisted this was a time-limited investment window and funds had to move today.",
    analystNotes:
      "Third occurrence tied to same receiver and identity markers.",
  },
  {
    id: "SSX-SEED-007",
    createdAt: "2026-04-09T12:12:00.000Z",
    sendingInstitution: "Harbor Savings",
    receivingInstitution: "NovaTrust Bank",
    victimAccountId: "HSB-4100-2222",
    receivingAccountId: "NVB-5010-8820",
    amount: 13800,
    timestamp: "2026-04-09T11:40",
    paymentRail: "Faster Payments",
    complaintType: "Romance",
    beneficiaryName: "Daniel Kline",
    phone: "+44 7700 900442",
    email: "daniel.kline.travel@outlookmail.co.uk",
    deviceId: "DEV-7K4D-210A",
    ipAddress: "102.67.14.38",
    victimStatement:
      "They said they loved me and needed immediate release fees to get home.",
    analystNotes:
      "Second linked romance report with shared receiver and contact markers.",
  },
  {
    id: "SSX-SEED-008",
    createdAt: "2026-04-11T09:05:00.000Z",
    sendingInstitution: "Albion National Bank",
    receivingInstitution: "Harbor Savings",
    victimAccountId: "ANB-9987-6655",
    receivingAccountId: "HSB-6022-1901",
    amount: 4200,
    timestamp: "2026-04-11T08:49",
    paymentRail: "Card Transfer",
    complaintType: "Purchase",
    beneficiaryName: "Kestrel Market Ltd",
    phone: "+44 7700 900619",
    email: "accounts.kestrel.market@inbox.eu",
    deviceId: "DEV-5T8N-744M",
    ipAddress: "77.103.18.62",
    victimStatement:
      "Seller requested card transfer after invoice and disappeared after payment.",
    analystNotes:
      "Likely marketplace purchase scam with moderate linkage.",
  },
  {
    id: "SSX-SEED-009",
    createdAt: "2026-04-12T15:18:00.000Z",
    sendingInstitution: "Beacon Mutual Bank",
    receivingInstitution: "Crownline Payments",
    victimAccountId: "BMB-2877-5531",
    receivingAccountId: "CRP-2200-7702",
    amount: 28750,
    timestamp: "2026-04-12T14:58",
    paymentRail: "SWIFT",
    complaintType: "Invoice",
    beneficiaryName: "Case Resolution Services",
    phone: "+44 7700 900778",
    email: "secure.team.notice@mailbox.org",
    deviceId: "DEV-1P9L-403X",
    ipAddress: "91.188.119.203",
    victimStatement:
      "Accounts team received urgent payment reroute instructions and transferred before verification.",
    analystNotes:
      "Invoice-redirection variant appears to overlap with impersonation cluster.",
  },
  {
    id: "SSX-SEED-010",
    createdAt: "2026-04-14T13:40:00.000Z",
    sendingInstitution: "Summit Retail Finance",
    receivingInstitution: "Meridian Retail Bank",
    victimAccountId: "SRF-5510-3319",
    receivingAccountId: "MRB-9300-3312",
    amount: 5400,
    timestamp: "2026-04-14T13:05",
    paymentRail: "Faster Payments",
    complaintType: "Other",
    beneficiaryName: "Aster Helpdesk",
    phone: "+44 7700 900101",
    email: "advisor.lunar@protonmail.com",
    deviceId: "DEV-9F2A-11C0",
    ipAddress: "185.17.42.201",
    victimStatement:
      "Received support chat prompt to secure account through immediate transfer.",
    analystNotes:
      "Cross-over into investment artifact set despite different narrative label.",
  },
  {
    id: "SSX-SEED-011",
    createdAt: "2026-04-16T17:03:00.000Z",
    sendingInstitution: "NovaTrust Bank",
    receivingInstitution: "Meridian Retail Bank",
    victimAccountId: "NVB-4400-1822",
    receivingAccountId: "MRB-7749-2201",
    amount: 66000,
    timestamp: "2026-04-16T16:47",
    paymentRail: "CHAPS",
    complaintType: "Investment",
    beneficiaryName: "Lunar Growth Ltd",
    phone: "+44 7700 900101",
    email: "advisor.lunar@protonmail.com",
    deviceId: "DEV-9F2A-11C0",
    ipAddress: "185.17.42.201",
    victimStatement:
      "Victim moved pension funds after advisor promised secured returns in crypto wallet.",
    analystNotes:
      "High-value transfer with repeated cluster indicators.",
  },
  {
    id: "SSX-SEED-012",
    createdAt: "2026-04-17T10:28:00.000Z",
    sendingInstitution: "Harbor Savings",
    receivingInstitution: "NovaTrust Bank",
    victimAccountId: "HSB-7722-9181",
    receivingAccountId: "NVB-5010-8820",
    amount: 19900,
    timestamp: "2026-04-17T10:01",
    paymentRail: "Faster Payments",
    complaintType: "Romance",
    beneficiaryName: "Daniel Kline",
    phone: "+44 7700 900442",
    email: "daniel.kline.travel@outlookmail.co.uk",
    deviceId: "DEV-7K4D-210A",
    ipAddress: "102.67.14.38",
    victimStatement:
      "Partner requested release funds urgently and promised repayment once cleared by border police.",
    analystNotes:
      "Third linked romance event with same beneficiary and receiver.",
  },
];

export function buildSeedCases(): ScamCase[] {
  const chronological = [...seedDrafts].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const builtCases: ScamCase[] = [];

  for (const seed of chronological) {
    const { id, createdAt, ...draft } = seed;
    const scoring = calculateMockRiskOutputs(draft, builtCases);

    builtCases.push({
      id: id ?? createCaseId(),
      createdAt,
      ...draft,
      ...scoring,
    });
  }

  return builtCases.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
