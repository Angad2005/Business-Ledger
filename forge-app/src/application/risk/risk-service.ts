import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { RelatedWorkRepository } from "../../ports/related-work.repository";
import type { RiskSnapshotRepository } from "../../ports/risk.repository";
import type { RiskAssessment } from "../../domain/risk/risk.types";
import { evaluate } from "../../domain/risk/risk-rules";
import { RISK_ENGINE_VERSION } from "../../domain/risk/risk-engine";
import { RISK_REASON_TEXT } from "../../domain/risk/risk-reasons";

export interface RiskDeps {
  commitments: CommitmentRepository;
  evidence: EvidenceRepository;
  relatedWork: RelatedWorkRepository;
  riskSnapshots: RiskSnapshotRepository;
}

/** Deterministic risk evaluation — rules engine, no LLM. */
export async function evaluateRisk(deps: RiskDeps, commitmentId: string): Promise<RiskAssessment | null> {
  const commitment = await deps.commitments.get(commitmentId);
  if (!commitment) return null;
  const [evidence, relatedWork] = await Promise.all([
    deps.evidence.listByCommitment(commitmentId),
    deps.relatedWork.listByCommitment(commitmentId),
  ]);
  const result = evaluate({ commitment, evidence, relatedWork });
  return deps.riskSnapshots.save({
    commitmentId,
    level: result.level,
    reasons: result.reasons,
    evaluatedAt: new Date().toISOString(),
    engineVersion: RISK_ENGINE_VERSION,
  });
}

export async function explainRisk(deps: RiskDeps, commitmentId: string) {
  const latest = await deps.riskSnapshots.latestFor(commitmentId);
  if (!latest) return null;
  return {
    ...latest,
    reasons: latest.reasons.map((r) => ({
      ...r,
      summary: RISK_REASON_TEXT[r.code] ?? r.description,
    })),
  };
}

export async function reconcileRisks(deps: RiskDeps): Promise<{ evaluated: number }> {
  const commitments = await deps.commitments.listAll();
  for (const c of commitments) {
    if (["fulfilled", "cancelled"].includes(c.status)) continue;
    await evaluateRisk(deps, c.id);
  }
  return { evaluated: commitments.length };
}
