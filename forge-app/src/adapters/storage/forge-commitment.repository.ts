import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { Commitment, CommitmentDraft, CommitmentStatus } from "../../domain/commitments/commitment.types";
import { Filter, FilterConditions, WhereConditions } from "@forge/kvs";
import { transition } from "../../domain/commitments/commitment.lifecycle";
import { validateDraft } from "../../domain/commitments/commitment.policy";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "commitments";

function toEntity(draft: CommitmentDraft, actor: string): Commitment {
  const now = new Date().toISOString();
  return {
    id: newId("cmp"),
    title: draft.title,
    description: draft.description ?? "",
    accountId: draft.accountId,
    ownerAccountId: draft.ownerAccountId,
    promisedBy: draft.promisedBy,
    dueAt: draft.dueAt,
    status: "candidate",
    evidenceIds: [],
    relatedWorkIds: [],
    sourceRef: draft.sourceRef,
    sourceUrl: draft.sourceUrl,
    createdBy: actor,
    version: 1,
    createdAt: now,
    updatedAt: now,
  };
}

export const forgeCommitmentRepository: CommitmentRepository = {
  async create(draft, actorAccountId) {
    const issues = validateDraft(draft);
    if (issues.length > 0) {
      throw new Error(`Invalid commitment draft: ${issues.map((i) => i.message).join("; ")}`);
    }
    const commitment = toEntity(draft, actorAccountId);
    await put(ENTITY, commitment);
    return commitment;
  },

  async get(id) {
    return getOne<Commitment>(ENTITY, id);
  },

  async update(id, patch, _actor) {
    const existing = await this.get(id);
    if (!existing) throw new Error(`Commitment not found: ${id}`);
    const next: Commitment = {
      ...existing,
      ...patch,
      id,
      version: existing.version + 1,
      updatedAt: new Date().toISOString(),
    };
    await put(ENTITY, next);
    return next;
  },

  async setStatus(id, status) {
    const existing = await this.get(id);
    if (!existing) throw new Error(`Commitment not found: ${id}`);
    const next = transition(existing, status);
    await put(ENTITY, next);
    return next;
  },

  async listByAccount(accountId) {
    return query<Commitment>(ENTITY, { index: "by-account", partition: [accountId] });
  },

  async listByStatus(status) {
    return query<Commitment>(ENTITY, { index: "by-status", partition: [status] });
  },

  async listDueBefore(isoDate) {
    return query<Commitment>(ENTITY, {
      index: "by-due",
      range: WhereConditions.lessThan(isoDate),
      filters: new Filter<Commitment>()
        .and("status", FilterConditions.notEqualTo("fulfilled"))
        .and("status", FilterConditions.notEqualTo("cancelled")),
    });
  },

  async listCandidates() {
    const results = await Promise.all(
      (["candidate", "draft"] as CommitmentStatus[]).map((status) =>
        query<Commitment>(ENTITY, { index: "by-status", partition: [status] })
      )
    );
    return results.flat();
  },

  async listAll(limit = 200) {
    return query<Commitment>(ENTITY, { index: "createdBy" }, limit);
  },
};
