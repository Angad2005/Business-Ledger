import { describe, it, expect } from "vitest";
import { detectDrift, detectDeadlineDeviation, detectBlocker } from "../../../src/domain/drift/drift-detectors";
import type { DriftContext } from "../../../src/domain/drift/drift-detectors";
import type { Commitment } from "../../../src/domain/commitments/commitment.types";
import type { CommitmentBaseline } from "../../../src/domain/baselines/baseline.types";
import type { RelatedWork } from "../../../src/domain/related-work/related-work.types";

const commitment: Commitment = {
  id: "cmp_1",
  title: "Deliver revised onboarding workflow",
  description: "",
  accountId: "acc_acme",
  ownerAccountId: "user_lead",
  dueAt: "2026-11-20T00:00:00.000Z",
  status: "active",
  evidenceIds: [],
  relatedWorkIds: ["ONB-142"],
  createdBy: "user_lead",
  version: 1,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-04T00:00:00.000Z",
};

const baseline: CommitmentBaseline = {
  id: "base_1",
  commitmentId: "cmp_1",
  promisedTitle: "Deliver revised onboarding workflow",
  customerDeadline: "2026-11-20T00:00:00.000Z",
  version: 1,
  capturedAt: "2026-11-01T00:00:00.000Z",
  capturedBy: "user_lead",
};

const blockedWork: RelatedWork = {
  id: "w1",
  commitmentId: "cmp_1",
  product: "jira",
  sourceId: "ONB-142",
  title: "Onboarding rebuild",
  status: "Blocked",
  dueAt: "2026-11-24T00:00:00.000Z",
  url: "https://x/browse/ONB-142",
  isBlocked: true,
};

function ctx(overrides: Partial<DriftContext> = {}): DriftContext {
  return {
    commitment,
    baseline,
    evidence: [],
    relatedWork: [blockedWork],
    now: new Date("2026-11-05T00:00:00.000Z"),
    ...overrides,
  };
}

describe("drift detectors", () => {
  it("detects deadline deviation when work is due after promise", () => {
    const drift = detectDeadlineDeviation(ctx());
    expect(drift).not.toBeNull();
    expect(drift!.kind).toBe("deadline_deviation");
    expect(drift!.severity).toBe("warning"); // Nov20->Nov24 = 4d deviation (<7d threshold)
    expect((drift!.details as { deviationDays: number }).deviationDays).toBe(4);
  });

  it("detects blocker", () => {
    const drift = detectBlocker(ctx());
    expect(drift!.kind).toBe("blocker");
    expect(drift!.severity).toBe("critical");
    expect(drift!.refs).toContain("ONB-142");
  });

  it("returns no drift for fulfilled commitments", () => {
    const events = detectDrift(ctx({ commitment: { ...commitment, status: "fulfilled" } }));
    expect(events.filter((e) => e.kind === "blocker" || e.kind === "deadline_deviation")).toHaveLength(0);
  });

  it("detects missing owner vs baseline", () => {
    const events = detectDrift(ctx({ commitment: { ...commitment, ownerAccountId: undefined } }));
    expect(events.some((e) => e.kind === "owner_change")).toBe(true);
  });

  it("detects scope change vs baseline", () => {
    const events = detectDrift(ctx({ commitment: { ...commitment, title: "Deliver onboarding v2" } }));
    expect(events.some((e) => e.kind === "scope_change")).toBe(true);
  });

  it("flags missing evidence", () => {
    const events = detectDrift(ctx({ evidence: [], relatedWork: [] }));
    expect(events.some((e) => e.kind === "evidence_stale")).toBe(true);
  });
});
