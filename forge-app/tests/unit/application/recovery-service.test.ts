import { describe, expect, it } from "vitest";
import type { Commitment } from "../../../src/domain/commitments/commitment.types";
import type { RecoveryPlan } from "../../../src/domain/recovery/recovery.types";
import { decideRecoveryPlan, type RecoveryDeps } from "../../../src/application/recovery/recovery-service";

describe("decideRecoveryPlan", () => {
  it("returns approved steps with the materialized proposal IDs", async () => {
    const plan: RecoveryPlan = {
      id: "plan-1",
      commitmentId: "commitment-1",
      driftEventIds: [],
      summary: "Recovery plan",
      steps: [
        {
          id: "step-task",
          kind: "create_task",
          title: "Create recovery task",
          description: "Track recovery",
          status: "pending",
        },
        {
          id: "step-update",
          kind: "customer_update",
          title: "Prepare customer update",
          description: "Prepare an update",
          status: "pending",
        },
      ],
      status: "pending_approval",
      createdBy: "user-1",
      createdAt: "2026-11-17T00:00:00.000Z",
      updatedAt: "2026-11-17T00:00:00.000Z",
    };
    const commitment: Commitment = {
      id: "commitment-1",
      title: "Deliver onboarding",
      description: "",
      status: "active",
      evidenceIds: [],
      relatedWorkIds: [],
      sourceRef: "jira:ABC-123",
      createdBy: "user-1",
      version: 1,
      createdAt: "2026-11-17T00:00:00.000Z",
      updatedAt: "2026-11-17T00:00:00.000Z",
    };
    const savedPlans: RecoveryPlan[] = [];
    const proposalIds: string[] = [];
    const deps: RecoveryDeps = {
      recovery: {
        save: async (value) => {
          const saved = { ...value, steps: value.steps.map((step) => ({ ...step })) };
          savedPlans.push(saved);
          return saved;
        },
        get: async () => plan,
        latestFor: async () => null,
        listByStatus: async () => [],
      },
      drift: {
        save: async (event) => event,
        listByCommitment: async () => [],
        listOpen: async () => [],
        resolve: async () => {
          throw new Error("Not used by this test");
        },
        findDuplicate: async () => null,
      },
      commitments: {
        create: async () => commitment,
        get: async () => commitment,
        update: async () => commitment,
        setStatus: async () => commitment,
        listByAccount: async () => [],
        listByStatus: async () => [],
        listDueBefore: async () => [],
        listCandidates: async () => [],
        listAll: async () => [],
      },
      proposals: {
        create: async (proposal) => {
          const id = `proposal-${proposalIds.length + 1}`;
          proposalIds.push(id);
          return { ...proposal, id, status: "pending", createdAt: "2026-11-17T00:00:00.000Z" };
        },
        get: async () => null,
        update: async () => {
          throw new Error("Not used by this test");
        },
        listByStatus: async () => [],
        listByCommitment: async () => [],
      },
      audit: {
        record: async (event) => ({
          ...event,
          id: "audit-1",
          createdAt: "2026-11-17T00:00:00.000Z",
        }),
        listByEntity: async () => [],
      },
      relatedWork: {
        upsertMany: async () => {},
        listByCommitment: async () => [],
      },
      jira: {
        getIssue: async () => null,
        searchIssues: async () => [],
        createIssue: async () => ({ key: "ABC-1", url: "https://example.invalid/ABC-1" }),
        extractCandidates: async () => [],
      },
      graph: {
        relationshipsForIssue: async () => [],
        relationshipsForPage: async () => [],
        peopleForIssue: async () => [],
      },
    };

    const result = await decideRecoveryPlan(deps, plan.id, true, "user-2");

    expect(savedPlans).toHaveLength(2);
    expect(result.steps.map((step) => [step.status, step.actionProposalId])).toEqual([
      ["proposed", "proposal-1"],
      ["proposed", "proposal-2"],
    ]);
    expect(savedPlans[1].steps).toEqual(result.steps);
  });
});
