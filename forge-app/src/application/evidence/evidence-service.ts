import type { Evidence } from "../../domain/evidence/evidence.types";
import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { AuditRepository } from "../../ports/audit.repository";

export interface EvidenceDeps {
  evidence: EvidenceRepository;
  commitments: CommitmentRepository;
  audit: AuditRepository;
}

export async function attachEvidence(
  deps: EvidenceDeps,
  input: Omit<Evidence, "id" | "capturedAt" | "verificationStatus"> & {
    verificationStatus?: Evidence["verificationStatus"];
  },
  actorAccountId: string
): Promise<Evidence> {
  const evidence = await deps.evidence.create({
    ...input,
    verificationStatus: input.verificationStatus ?? "unverified",
  });
  const commitment = await deps.commitments.get(input.commitmentId);
  if (commitment) {
    await deps.commitments.update(
      commitment.id,
      { evidenceIds: [...new Set([...commitment.evidenceIds, evidence.id])] },
      actorAccountId
    );
  }
  await deps.audit.record({
    entityType: "evidence",
    entityId: evidence.id,
    action: "evidence.attached",
    actorAccountId,
    detail: { commitmentId: input.commitmentId, source: input.source },
  });
  return evidence;
}

export async function retrieveEvidence(deps: EvidenceDeps, commitmentId: string): Promise<Evidence[]> {
  return deps.evidence.listByCommitment(commitmentId);
}

export async function verifyEvidence(
  deps: EvidenceDeps,
  evidenceId: string,
  status: Evidence["verificationStatus"],
  actorAccountId: string
): Promise<Evidence> {
  const updated = await deps.evidence.setVerificationStatus(evidenceId, status);
  await deps.audit.record({
    entityType: "evidence",
    entityId: evidenceId,
    action: `evidence.${status}`,
    actorAccountId,
  });
  return updated;
}
