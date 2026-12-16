import { beforeEach, describe, expect, it } from "vitest";

import { readReports, updateReportStatus } from "@/lib/civicfix-storage";

describe("CivicFix browser report storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists a selected review status without changing other reports", () => {
    const seeded = readReports();
    const first = seeded.find((report) => report.id === "sample-marian-drainage");
    const second = seeded.find((report) => report.id === "sample-goldie-electrical");

    if (!first || !second) throw new Error("Expected the two seeded civic reports.");

    const result = updateReportStatus(first.id, "Dispatched");

    expect(result.persisted).toBe(true);
    expect(result.reports.find((report) => report.id === first.id)?.status).toBe("Dispatched");
    expect(result.reports.find((report) => report.id === second.id)?.status).toBe(second.status);
    expect(readReports().find((report) => report.id === first.id)?.status).toBe("Dispatched");
  });
});