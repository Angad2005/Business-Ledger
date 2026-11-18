import { describe, it, expect } from "vitest";
import { evaluate, levelFromReasons } from "../../../src/domain/risk/risk-rules";
import { transition, canTransition, isReadyForActivation } from "../../../src/domain/commitments/commitment.lifecycle";
import type { Commitment } from "../../../src/domain/commitments/commitment.types";
import type { RiskContext } from "../../../src/domain/risk/risk-engine";

const baseCommitment: Commitment = {
  id: "cmp_1",
  title: "Deliver onboarding workflow",
  description: "",
  accountId: "acc_1",
  ownerAccountId: "user_1",
  dueAt: "2026-12-01T00:00:00.000Z",
  status: "active",
  evidenceIds: [],
  relatedWorkIds: [],
  createdBy: "user_1",
  version: 1,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-01T00:00:00.000Z",
};

function ctx(overrides: Partial<RiskContext> = {}): RiskContext {
  return {
    commitment: baseCommitment,
    evidence: [],
    relatedWork: [],
    now: new Date("2026-11-05T00:00:00.000Z"),
    ...overrides,
  };
}

describe("risk rules", () => {
  it("R001 marks overdue when deadline passed and not fulfilled", () => {
    const result = evaluate(
      ctx({ commitment: { ...baseCommitment, dueAt: "2026-11-01T00:00:00.000Z" } })
    );
    expect(result.level).toBe("overdue");
    expect(result.reasons.some((r) => r.code === "R001")).toBe(true);
  });

  it("R002 flags missing owner", () => {
    const result = evaluate(ctx({ commitment: { ...baseCommitment, ownerAccountId: undefined } }));
    expect(result.reasons.some((r) => r.code === "R002")).toBe(true);
  });

  it("R003 flags blocked Jira work", () => {
    const result = evaluate(
      ctx({
        relatedWork: [
          {
            id: "w1",
            commitmentId: "cmp_1",
            product: "jira",
            sourceId: "ONB-1",
            title: "Blocked task",
            status: "Blocked",
            url: "https://x",
            isBlocked: true,
          },
        ],
      })
    );
    expect(result.level).toBe("at_risk");
    expect(result.reasons.some((r) => r.code === "R003")).toBe(true);
  });

  it("R004 flags work due after promise deadline", () => {
    const result = evaluate(
      ctx({
        relatedWork: [
          {
            id: "w1",
            commitmentId: "cmp_1",
            product: "jira",
            sourceId: "ONB-2",
            title: "Late task",
            status: "In Progress",
            dueAt: "2026-12-15T00:00:00.000Z",
            url: "https://x",
            isBlocked: false,
          },
        ],
      })
    );
    expect(result.reasons.some((r) => r.code === "R004")).toBe(true);
  });

  it("returns clear when nothing matches", () => {
    const result = evaluate(
      ctx({
        commitment: { ...baseCommitment, dueAt: "2027-01-01T00:00:00.000Z" },
        evidence: [
          {
            id: "e1",
            commitmentId: "cmp_1",
            source: "jira",
            sourceId: "ONB-1",
            sourceUrl: "https://x",
            capturedAt: "2026-11-04T00:00:00.000Z",
            evidenceType: "delivery",
            verificationStatus: "verified",
          },
        ],
        relatedWork: [],
      })
    );
    expect(result.level).toBe("clear");
  });

  it("levelFromReasons enforces precedence", () => {
    expect(levelFromReasons([{ code: "R001", severity: "high" }])).toBe("overdue");
    expect(levelFromReasons([{ code: "R006", severity: "low" }])).toBe("watch");
    expect(levelFromReasons([])).toBe("clear");
  });
});

describe("commitment lifecycle", () => {
  it("allows candidate -> draft -> active", () => {
    expect(canTransition("candidate", "draft")).toBe(true);
    expect(canTransition("draft", "active")).toBe(true);
    expect(canTransition("active", "fulfilled")).toBe(true);
    expect(canTransition("fulfilled", "active")).toBe(false);
  });

  it("blocks activation without required fields", () => {
    const draft: Commitment = { ...baseCommitment, status: "draft", accountId: undefined, ownerAccountId: undefined };
    expect(isReadyForActivation(draft)).toBe(false);
    expect(() => transition(draft, "active")).toThrow(/missing required fields/);
  });

  it("bumps version on transition", () => {
    const next = transition({ ...baseCommitment, status: "draft" }, "active");
    expect(next.version).toBe(baseCommitment.version + 1);
  });
});
