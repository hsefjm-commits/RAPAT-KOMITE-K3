export type SectionId =
  | "sec-0"
  | "sec-1"
  | "sec-2"
  | "sec-3"
  | "sec-4"
  | "sec-5"
  | "sec-6";

export type AppMode = "present" | "edit";

export interface SectionDefinition {
  id: SectionId;
  code: string;
  label: string;
  shortLabel: string;
}

export interface AgendaItem {
  code: string;
  title: string;
  desc: string;
  targetSec: SectionId;
}

export type PicaStatus = "ON PROGRES" | "CLOSED" | "OVERDUE";

export interface PicaItem {
  id: number;
  deviasi: string;
  tindakan: string;
  pic: string;
  tglSelesai: string;
  reInspeksi: string;
  status: PicaStatus;
  buktiFoto: string;
  buktiCaption: string;
}

export interface LeadingSummaryCard {
  category: string;
  value: string;
  desc: string;
  color: "emerald" | "blue" | "amber";
}

export interface LeadingProgram {
  name: string;
  pct: number;
}

export interface LaggingHighlight {
  label: string;
  value: string;
  target: string;
  alert: boolean;
}

export interface LaggingRow {
  group: string;
  code: string;
  param: string;
  target: string;
  actual: string;
}

export interface SafetyCounter {
  label: string;
  value: number;
}

export interface IncidentCase {
  id: string;
  date: string;
  victim: string;
  unit: string;
  location: string;
  type: string;
  chronology: string;
  photo: string;
  photoLabel: string;
  xrayPhoto: string;
  xrayLabel: string;
}

export interface TrendSummaryNote {
  title: string;
  desc: string;
}

export interface SafetyOfficerActivity {
  name: string;
  actual: number;
  target: number;
}

export interface SupervisorActivity {
  name: string;
  actual: number;
  target: number;
  pctText: string;
  status: string;
}

export interface PhotoDocItem {
  id: string;
  title: string;
  caption: string;
  photo: string;
}

export interface HealthFinding {
  label: string;
  count: number;
  sub: string;
}

export interface HealthReferenceRange {
  param: string;
  normal: string;
  warning: string;
  danger: string;
}

export interface DcuCause {
  name: string;
  count: number;
}

export interface FatigueFollowUp {
  name: string;
  count: string;
}

export interface HealthCampaign {
  title: string;
  ref: string;
  points: string;
}

export interface SafetyReward {
  id: string;
  worker: string;
  unit: string;
  reason: string;
  photo: string;
}

export interface HotIssue {
  id: string;
  severity: "KRITIS" | "TINGGI" | "SEDANG";
  title: string;
  desc: string;
  photo: string;
}

export interface PeriodData {
  id: string;
  name: string;
  customLogo: string;
  cover: {
    title: string;
    company: string;
    tagline: string;
    periodLabel: string;
    department: string;
    quote: string;
    agendas: AgendaItem[];
  };
  pica: {
    subtitle: string;
    mainNote: string;
    items: PicaItem[];
  };
  kpi: {
    leadingSummary: LeadingSummaryCard[];
    leadingPrograms: LeadingProgram[];
    laggingHighlights: LaggingHighlight[];
    laggingTable: LaggingRow[];
    monthlyStats: {
      manpower: string;
      safeManhours: string;
      counters: SafetyCounter[];
    };
  };
  incidents: {
    blurMedicalPhotos: boolean;
    cases: IncidentCase[];
    trendMonths: string[];
    injuryTrends: {
      mti: number[];
      lti: number[];
      fai: number[];
      pd: number[];
      summaryNotes: TrendSummaryNote[];
    };
    trafficTrends: {
      luarArea: number[];
      dalamArea: number[];
      note: string;
    };
  };
  safetyProgram: {
    safetyOfficerActivities: SafetyOfficerActivity[];
    supervisorActivities: SupervisorActivity[];
    supervisorNote: string;
    supervisorDocs: PhotoDocItem[];
    docs: PhotoDocItem[];
  };
  healthProgram: {
    totalManpower: string;
    findings: HealthFinding[];
    referenceRanges: HealthReferenceRange[];
    dcuBeforeWork: {
      totalCheck: number;
      fitToWork: number;
      fitWithNote: number;
      causes: DcuCause[];
    };
    fatigue: {
      sampleScreening: string;
      highRiskCount: number;
      fatigueConfirmed: number;
      followUps: FatigueFollowUp[];
    };
    fitToWorkTrend: {
      months: string[];
      fit: number[];
      fitNote: number[];
      temporaryUnfit: number[];
      highlightNote: string;
    };
    docs: PhotoDocItem[];
    extraDocs: PhotoDocItem[];
    campaigns: HealthCampaign[];
  };
  support: {
    rewards: SafetyReward[];
    punishments: string;
    hotIssues: HotIssue[];
    hotIssueDocs: PhotoDocItem[];
  };
}

export interface AppState {
  mode: AppMode;
  activeSection: SectionId;
  activePeriodId: string;
  periods: Record<string, PeriodData>;
}
