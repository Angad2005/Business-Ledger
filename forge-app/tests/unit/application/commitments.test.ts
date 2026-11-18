import { describe, it, expect } from "vitest";
import { createCommitment } from "../../../src/application/commitments/create-commitment";
import type { CommitmentDeps } from "../../../src/application/commitments/create-commitment";
import type { Commitment } from "../../../src/domain/commitments/commitment.types";
import type { AuditEvent } from "../../../src/domain/audit/audit-event.entity";

function makeDeps() {
  const store = new Map<string, Commitment>();
  const audits: AuditEvent[] = [];
  const deps: CommitmentDeps = {
    commitments: {
      async create(draft, actor) {
        const c: Commitment = {
          id: `cmp_${store.size + 1}`,
          description: draft.description ?? "",
          status: "candidate",
          evidenceIds: [],
          relatedWorkIds: [],
          createdBy: actor,
          version: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          ...draft,
        } as Commitment;
        store.set(c.id, c);
        return c;
      },
      async get(id) { return store.get(id) ?? null; },
      async update() { throw new Error("not implemented"); },
      async setStatus() { throw new Error("not implemented"); },
      async listByAccount() { return []; },
      async listByStatus() { return []; },
      async listDueBefore() { return []; },
      async listCandidates() { return []; },
      async listAll() { return [...store.values()]; },
    },
    evidence: { async create() { throw new Error("n/a"); }, async get() { return null; }, async listByCommitment() { return []; }, async setVerificationStatus() { throw new Error("n/a"); } },
    riskSnapshots: { async save() { throw new Error("n/a"); }, async latestFor() { return null; }, async latestForMany() { return new Map(); } },
    relatedWork: { async upsertMany() {}, async listByCommitment() { return []; } },
    audit: {
      async record(e) {
        const ev = { ...e, id: `aud_${audits.length + 1}`, createdAt: new Date().toISOString() };
        audits.push(ev);
        return ev;
      },
      async listByEntity() { return audits; },
    },
  };
  return { deps, audits };
}

describe("createCommitment use-case", () => {
  it("creates a candidate and records an audit event", async () => {
    const { deps, audits } = makeDeps();
    const c = await createCommitment(deps, { title: "Deliver X by Friday" }, "user_1");
    expect(c.status).toBe("candidate");
    expect(c.createdBy).toBe("user_1");
    expect(audits).toHaveLength(1);
    expect(audits[0].action).toBe("commitment.created");
  });

  it("rejects invalid drafts", async () => {
    const { deps } = makeDeps();
    await expect(createCommitment(deps, { title: "" }, "user_1")).rejects.toThrow(/Invalid commitment/);
  });
});
