export type ReportStatus = "Pending" | "Dispatched" | "Resolved";
export type PriorityTier = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type CivicReport = {
  id: string;
  createdAt: string;
  description: string;
  landmark: string;
  issueCategory: string;
  severityScore: number;
  priorityTier: PriorityTier;
  isDuplicateCluster: boolean;
  clusterLabel: string;
  assignedAgency: string;
  hazardReasoning: string;
  recommendedAction: string;
  confidenceScore: number;
  status: ReportStatus;
};

export type StatusUpdate = {
  reports: CivicReport[];
  persisted: boolean;
};

const STORAGE_KEY = "civicfix-ai:reports-v1";

export const SAMPLE_REPORTS: CivicReport[] = [
  {
    id: "sample-marian-drainage",
    createdAt: "2026-12-16T07:56:00.000Z",
    description: "Gutter don block full near Marian Market junction, water dey enter road",
    landmark: "Marian Road by Effio-Ette Junction, Calabar",
    issueCategory: "Drainage & Flooding",
    severityScore: 9,
    priorityTier: "CRITICAL",
    isDuplicateCluster: true,
    clusterLabel: "Marian Road Drainage Blockage",
    assignedAgency: "Cross River State Ministry of Works & Infrastructure",
    hazardReasoning: "Floodwater entering the carriageway can strand vehicles and put nearby pedestrians at risk.",
    recommendedAction: "Dispatch a drainage crew to clear the blocked gutter within 2 hours.",
    confidenceScore: 0.96,
    status: "Pending",
  },
  {
    id: "sample-goldie-electrical",
    createdAt: "2026-12-16T07:32:00.000Z",
    description: "High tension wire don fall near transformer for Goldie, spark dey comot",
    landmark: "Goldie Street, Calabar South",
    issueCategory: "Power & Electrical",
    severityScore: 10,
    priorityTier: "CRITICAL",
    isDuplicateCluster: true,
    clusterLabel: "Goldie Street Fallen Cable",
    assignedAgency: "PHED Emergency Response",
    hazardReasoning: "A sparking high-tension wire presents an immediate electrocution and fire hazard to the public.",
    recommendedAction: "Isolate the affected line and dispatch an emergency crew immediately, within 30 minutes.",
    confidenceScore: 0.98,
    status: "Dispatched",
  },
  {
    id: "sample-watt-waste",
    createdAt: "2026-12-16T06:58:00.000Z",
    description: "Waste don pile up for market entrance and dey block the walkway",
    landmark: "Watt Market main entrance, Calabar",
    issueCategory: "Waste & Sanitation",
    severityScore: 7,
    priorityTier: "HIGH",
    isDuplicateCluster: true,
    clusterLabel: "Watt Market Waste Overflow",
    assignedAgency: "Cross River State Waste Management Agency (CRSWMA)",
    hazardReasoning: "Accumulated waste is obstructing a busy walkway and can attract pests or spread contaminated runoff.",
    recommendedAction: "Send a collection team to clear the market entrance before the next trading period.",
    confidenceScore: 0.94,
    status: "Pending",
  },
  {
    id: "sample-highway-pothole",
    createdAt: "2026-12-15T17:28:00.000Z",
    description: "Big pothole crater don spoil two motor tire along highway",
    landmark: "Murtala Mohammed Highway by Highway Junction, Calabar",
    issueCategory: "Road & Pothole",
    severityScore: 8,
    priorityTier: "HIGH",
    isDuplicateCluster: true,
    clusterLabel: "Murtala Mohammed Highway Pothole",
    assignedAgency: "Cross River State Ministry of Works & Infrastructure",
    hazardReasoning: "A deep crater on a major highway can cause vehicle damage and sudden swerving into traffic.",
    recommendedAction: "Place temporary warning markers today and schedule a patching crew within 24 hours.",
    confidenceScore: 0.92,
    status: "Pending",
  },
  {
    id: "sample-etta-agbor-water",
    createdAt: "2026-12-15T15:40:00.000Z",
    description: "Water no dey flow for the public tap since yesterday morning",
    landmark: "Etta Agbor Road near the central junction, Calabar",
    issueCategory: "Water Supply",
    severityScore: 5,
    priorityTier: "MEDIUM",
    isDuplicateCluster: false,
    clusterLabel: "Etta Agbor Water Supply Interruption",
    assignedAgency: "Cross River State Water Board",
    hazardReasoning: "A prolonged local outage can limit access to safe water for nearby households and traders.",
    recommendedAction: "Inspect the local supply line and share a restoration estimate within one working day.",
    confidenceScore: 0.91,
    status: "Resolved",
  },
];

function sortNewestFirst(reports: CivicReport[]): CivicReport[] {
  return [...reports].sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt));
}

function isReport(value: unknown): value is CivicReport {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  const priority = row["priorityTier"];
  const status = row["status"];

  return (
    typeof row["id"] === "string" &&
    typeof row["createdAt"] === "string" &&
    typeof row["description"] === "string" &&
    typeof row["landmark"] === "string" &&
    typeof row["issueCategory"] === "string" &&
    typeof row["severityScore"] === "number" &&
    (priority === "CRITICAL" || priority === "HIGH" || priority === "MEDIUM" || priority === "LOW") &&
    typeof row["isDuplicateCluster"] === "boolean" &&
    typeof row["clusterLabel"] === "string" &&
    typeof row["assignedAgency"] === "string" &&
    typeof row["hazardReasoning"] === "string" &&
    typeof row["recommendedAction"] === "string" &&
    typeof row["confidenceScore"] === "number" &&
    (status === "Pending" || status === "Dispatched" || status === "Resolved")
  );
}

function saveReports(reports: CivicReport[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return true;
  } catch {
    return false;
  }
}

export function readReports(): CivicReport[] {
  if (typeof window === "undefined") return sortNewestFirst(SAMPLE_REPORTS);

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed: unknown = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.every(isReport)) {
        return sortNewestFirst(parsed);
      }
    }
  } catch {
    // A missing or unreadable local copy should still leave the demo usable.
  }

  const seeded = sortNewestFirst(SAMPLE_REPORTS);
  saveReports(seeded);
  return seeded;
}

export function updateReportStatus(id: string, status: ReportStatus): StatusUpdate {
  const reports = readReports().map((report) => (report.id === id ? { ...report, status } : report));
  return { reports, persisted: saveReports(reports) };
}