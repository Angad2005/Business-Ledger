import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { Evidence } from "../../domain/evidence/evidence.types";
import { truncateExcerpt } from "../../domain/evidence/evidence.entity";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "evidence";

export const forgeEvidenceRepository: EvidenceRepository = {
  async create(input) {
    const evidence: Evidence = {
      ...input,
      id: newId("evd"),
      excerpt: truncateExcerpt(input.excerpt),
      capturedAt: input.capturedAt ?? new Date().toISOString(),
    };
    await put(ENTITY, evidence);
    return evidence;
  },

  async get(id) {
    return getOne<Evidence>(ENTITY, id);
  },

  async listByCommitment(commitmentId) {
    return query<Evidence>(ENTITY, { index: "by-commitment", partition: [commitmentId] }, 200);
  },

  async setVerificationStatus(id, status) {
    const existing = await getOne<Evidence>(ENTITY, id);
    if (!existing) throw new Error(`Evidence not found: ${id}`);
    const next = { ...existing, verificationStatus: status };
    await put(ENTITY, next);
    return next;
  },
};
