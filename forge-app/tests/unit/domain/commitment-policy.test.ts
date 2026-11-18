import { describe, it, expect } from "vitest";
import { validateDraft } from "../../../src/domain/commitments/commitment.policy";
import { truncateExcerpt, MAX_EXCERPT_LENGTH } from "../../../src/domain/evidence/evidence.entity";
import { canDecide } from "../../../src/domain/actions/action-approval.policy";
import type { ActionProposal } from "../../../src/domain/actions/action-proposal.entity";

describe("commitment policy", () => {
  it("requires title and valid dueAt", () => {
    expect(validateDraft({ title: "" })).toHaveLength(1);
    expect(validateDraft({ title: "x", dueAt: "not-a-date" })).toHaveLength(1);
    expect(validateDraft({ title: "x", dueAt: "2026-12-01" })).toHaveLength(0);
  });
});

describe("evidence policy", () => {
  it("truncates excerpts", () => {
    const long = "a".repeat(MAX_EXCERPT_LENGTH + 10);
    expect(truncateExcerpt(long)!.length).toBeLessThanOrEqual(MAX_EXCERPT_LENGTH + 1);
    expect(truncateExcerpt("short")).toBe("short");
  });
});

describe("action approval", () => {
  const pending: ActionProposal = {
    id: "a1",
    commitmentId: "c1",
    actionKey: "propose-follow-up",
    payload: {},
    proposedBy: "agent",
    status: "pending",
    createdAt: "2026-11-05T00:00:00.000Z",
  };
  it("only pending proposals can be decided", () => {
    expect(canDecide(pending)).toBe(true);
    expect(canDecide({ ...pending, status: "approved" })).toBe(false);
  });
});
