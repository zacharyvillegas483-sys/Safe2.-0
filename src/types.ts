export interface Student {
  id: string;
  name: string;
  section: string;
  studentId: string;
}

export interface SafetyReport {
  id?: number | string;
  studentId: string;
  fullName: string;
  section: string;
  safetyTier: number; // 0: Unverified, 1: Safe & Stable, 2: Minor Issues, 3: Ongoing Care, 4: Support ASAP, 5: Critical/At Risk
  notes: string;
  timestamp: string;
  syncedOffline?: boolean;
  location?: string;
  guardianContact?: string;
}

export interface StudentStatusDto {
  studentId: string;
  name: string;
  section: string;
  tier: number;
  notes: string;
  timestamp: string | null;
  syncedOffline?: boolean;
  location?: string;
}

export interface SectionDashboardResponse {
  section: string;
  totalStudents: number;
  unverified: number;
  tier1Safe: number;
  tier2Minor: number;
  tier3Moderate: number;
  tier4Serious: number;
  tier5Critical: number;
  roster: StudentStatusDto[];
}

export interface ParentCheckResponse {
  status: string;
  report?: SafetyReport;
  student?: {
    studentId: string;
    name: string;
    section: string;
  };
  message?: string;
  success?: boolean;
}

export interface SafetyTierInfo {
  tier: number;
  title: string;
  shortLabel: string;
  desc: string;
  urgency: 'routine' | 'monitoring' | 'medical' | 'urgent' | 'critical' | 'unverified';
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  accentBg: string;
}

export const SAFETY_TIERS: Record<number, SafetyTierInfo> = {
  1: {
    tier: 1,
    title: 'Tier 1: Safe & Stable',
    shortLabel: 'Safe & Stable',
    desc: 'No injuries, no immediate medical or psychosocial needs. Back to basic routine.',
    urgency: 'routine',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    badgeText: 'text-emerald-700',
    borderColor: 'border-emerald-500',
    accentBg: 'bg-emerald-500',
  },
  2: {
    tier: 2,
    title: 'Tier 2: Safe / Minor Issues',
    shortLabel: 'Minor Issues',
    desc: 'Minor injuries healed or healing. Sleep trouble, anxiety, or lost belongings.',
    urgency: 'monitoring',
    badgeBg: 'bg-teal-50 text-teal-800 border-teal-200',
    badgeText: 'text-teal-700',
    borderColor: 'border-teal-500',
    accentBg: 'bg-teal-500',
  },
  3: {
    tier: 3,
    title: 'Tier 3: Needs Ongoing Care',
    shortLabel: 'Ongoing Care',
    desc: 'Recovering from injury or illness. Needs medication, dressing changes, or clinic follow-up.',
    urgency: 'medical',
    badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
    badgeText: 'text-amber-700',
    borderColor: 'border-amber-500',
    accentBg: 'bg-amber-500',
  },
  4: {
    tier: 4,
    title: 'Tier 4: Needs Support (ASAP)',
    shortLabel: 'Urgent Care (ASAP)',
    desc: 'Serious injury, untreated infection, trauma, or severe physical/mental distress.',
    urgency: 'urgent',
    badgeBg: 'bg-orange-50 text-orange-800 border-orange-200',
    badgeText: 'text-orange-700',
    borderColor: 'border-orange-500',
    accentBg: 'bg-orange-500',
  },
  5: {
    tier: 5,
    title: 'Tier 5: Critical / At Risk',
    shortLabel: 'Critical / At Risk',
    desc: 'Still missing, displaced, no food/water, trapped, or severe mental health crisis.',
    urgency: 'critical',
    badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
    badgeText: 'text-rose-700',
    borderColor: 'border-rose-600',
    accentBg: 'bg-rose-600',
  },
  0: {
    tier: 0,
    title: 'Tier 0: Unverified',
    shortLabel: 'Awaiting Report',
    desc: 'No safety report submitted yet. Student is currently unaccounted for in drill rolls.',
    urgency: 'unverified',
    badgeBg: 'bg-slate-100 text-slate-700 border-slate-300',
    badgeText: 'text-slate-600',
    borderColor: 'border-slate-300',
    accentBg: 'bg-slate-400',
  },
};
