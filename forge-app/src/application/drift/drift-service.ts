import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { BaselineRepository } from "../../ports/baseline.repository";
import type { DriftRepository } from "../../ports/drift.repository";
import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { RelatedWorkRepository } from "../../ports/related-work.repository";
import type { AuditRepository } from "../../ports/audit.repository";
import { detectDrift } from "../../domain/drift/drift-detectors";
import type { DriftEvent } from "../../domain/drift/drift.types";
import type { CommitmentBaseline } from "../../domain/baselines/baseline.types";

export interface DriftDeps {
  commitments: CommitmentRepository;
  baselines: BaselineRepository;
  drift: DriftRepository;
  evidence: EvidenceRepository;
  relatedWork: RelatedWorkRepository;
  audit: AuditRepository;
}

/** Capture (or refresh) the immutable promise baseline for a commitment. */
export async function captureBaseline(
  deps: DriftDeps,
  commitmentId: string,
  actorAccountId: string,
  force = false
): Promise<CommitmentBaseline> {
  const commitment = await deps.commitments.get(commitmentId);
  if (!commitment) throw new Error(`Commitment not found: ${commitmentId}`);
  const existing = await deps.baselines.latestFor(commitmentId);
  if (existing && !force) return existing;

  const baseline = await deps.baselines.capture({
    commitmentId,
    promisedTitle: commitment.title,
    promisedDescription: commitment.description,
    customerDeadline: commitment.dueAt,
    scopeSummary: commitment.description?.slice(0, 280),
    promisedBy: commitment.promisedBy,
    ownerAccountId: commitment.ownerAccountId,
    sourceRef: commitment.sourceRef,
    sourceUrl: commitment.sourceUrl,
    capturedBy: actorAccountId,
  });
  await deps.audit.record({
    entityType: "commitment-baseline",
    entityId: baseline.id,
    action: "baseline.captured",
    actorAccountId,
    detail: { commitmentId, version: baseline.version },
  });
  return baseline;
}

/**
 * Promise Drift Radar core: compare baseline promise vs live Jira/Confluence
 * reality. Persists new DriftEvents (deduped by kind+summary) and resolves
 * events whose condition no longer holds.
 */
export async function runDriftDetection(
  deps: DriftDeps,
  commitmentId: string
): Promise<{ detected: DriftEvent[]; resolved: number }> {
  const commitment = await deps.commitments.get(commitmentId);
  if (!commitment) throw new Error(`Commitment not found: ${commitmentId}`);

  const baseline = await deps.baselines.latestFor(commitmentId);
  const [evidence, relatedWork] = await Promise.all([
    deps.evidence.listByCommitment(commitmentId),
    deps.relatedWork.listByCommitment(commitmentId),
  ]);

  const detectedEvents = detectDrift({ commitment, baseline, evidence, relatedWork });
  const persisted: DriftEvent[] = [];

  for (const event of detectedEvents) {
    const dup = await deps.drift.findDuplicate(commitmentId, event.kind, event.summary);
    if (!dup) {
      persisted.push(await deps.drift.save(event));
    }
  }

  // Resolve open events whose condition cleared
  const open = await deps.drift.listByCommitment(commitmentId);
  const openUnresolved = open.filter((e) => !e.resolvedAt);
  const stillTrue = new Set(persisted.map((e) => `${e.kind}:${e.summary}`));
  let resolved = 0;
  for (const e of openUnresolved) {
    if (!stillTrue.has(`${e.kind}:${e.summary}`)) {
      await deps.drift.resolve(e.id, "system:drift-engine");
      resolved++;
    }
  }

  await deps.audit.record({
    entityType: "commitment",
    entityId: commitmentId,
    action: "drift.detected",
    actorAccountId: "system:drift-engine",
    detail: { detected: persisted.length, resolved },
  });

  return { detected: persisted, resolved };
}

export async function listDrift(
  deps: DriftDeps,
  commitmentId: string
): Promise<DriftEvent[]> {
  return deps.drift.listByCommitment(commitmentId);
}

export async function listOpenDrift(deps: DriftDeps, limit?: number): Promise<DriftEvent[]> {
  return deps.drift.listOpen(limit);
}
