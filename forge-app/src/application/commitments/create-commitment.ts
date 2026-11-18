import type { Commitment, CommitmentDraft } from "../../domain/commitments/commitment.types";
import { validateDraft } from "../../domain/commitments/commitment.policy";
import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { AuditRepository } from "../../ports/audit.repository";
import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { RiskSnapshotRepository } from "../../ports/risk.repository";
import type { RelatedWorkRepository } from "../../ports/related-work.repository";

export interface CommitmentDeps {
  commitments: CommitmentRepository;
  evidence: EvidenceRepository;
  riskSnapshots: RiskSnapshotRepository;
  relatedWork: RelatedWorkRepository;
  audit: AuditRepository;
}

export async function createCommitment(
  deps: CommitmentDeps,
  draft: CommitmentDraft,
  actorAccountId: string
): Promise<Commitment> {
  const issues = validateDraft(draft);
  if (issues.length > 0) {
    throw new Error(`Invalid commitment draft: ${issues.map((i) => i.message).join("; ")}`);
  }
  const commitment = await deps.commitments.create(draft, actorAccountId);
  await deps.audit.record({
    entityType: "commitment",
    entityId: commitment.id,
    action: "commitment.created",
    actorAccountId,
    detail: { title: commitment.title, status: commitment.status },
  });
  return commitment;
}

export async function getCommitment(deps: CommitmentDeps, id: string): Promise<Commitment | null> {
  return deps.commitments.get(id);
}

export async function listCommitments(
  deps: CommitmentDeps,
  filter: { status?: Commitment["status"]; accountId?: string }
): Promise<Commitment[]> {
  if (filter.status) return deps.commitments.listByStatus(filter.status);
  if (filter.accountId) return deps.commitments.listByAccount(filter.accountId);
  return deps.commitments.listAll();
}

export async function updateCommitment(
  deps: CommitmentDeps,
  id: string,
  patch: Partial<Commitment>,
  actorAccountId: string
): Promise<Commitment> {
  const updated = await deps.commitments.update(id, patch, actorAccountId);
  await deps.audit.record({
    entityType: "commitment",
    entityId: id,
    action: "commitment.updated",
    actorAccountId,
    detail: { fields: Object.keys(patch) },
  });
  return updated;
}

export async function setCommitmentStatus(
  deps: CommitmentDeps,
  id: string,
  status: Commitment["status"],
  actorAccountId: string
): Promise<Commitment> {
  const updated = await deps.commitments.setStatus(id, status);
  await deps.audit.record({
    entityType: "commitment",
    entityId: id,
    action: `commitment.${status}`,
    actorAccountId,
  });
  return updated;
}
