import type { CommitmentRepository } from "../../ports/commitment.repository";
import type { AccountRepository } from "../../ports/account.repository";
import type { EvidenceRepository } from "../../ports/evidence.repository";
import type { RelatedWorkRepository } from "../../ports/related-work.repository";
import type { RiskSnapshotRepository } from "../../ports/risk.repository";
import type { BaselineRepository } from "../../ports/baseline.repository";
import type { DriftRepository } from "../../ports/drift.repository";
import type { AuditRepository } from "../../ports/audit.repository";
import { transition } from "../../domain/commitments/commitment.lifecycle";
import { evaluate } from "../../domain/risk/risk-rules";
import { RISK_ENGINE_VERSION } from "../../domain/risk/risk-engine";

export interface SeedDeps {
  commitments: CommitmentRepository;
  accounts: AccountRepository;
  evidence: EvidenceRepository;
  relatedWork: RelatedWorkRepository;
  riskSnapshots: RiskSnapshotRepository;
  baselines: BaselineRepository;
  drift: DriftRepository;
  audit: AuditRepository;
}

/**
 * Seed the Acme demo scenario for judges/dev.
 * Idempotent-ish: skips if an "Acme Corporation" account + PL commitment exist.
 * DEV ONLY — remove or gate before Marketplace submission.
 */
export async function seedDemoScenario(deps: SeedDeps, actorAccountId: string) {
  const existing = await deps.accounts.findByName("Acme Corporation");
  if (existing) {
    const commitments = await deps.commitments.listByAccount(existing.id);
    if (commitments.length > 0) {
      return { seeded: false, reason: "Acme scenario already exists", accountId: existing.id };
    }
  }

  const account = await deps.accounts.upsert({
    name: "Acme Corporation",
    domain: "acme.example.com",
    tier: "strategic",
  });

  const commitment = await deps.commitments.create(
    {
      title: "Deliver revised onboarding workflow",
      description: "Revised onboarding workflow promised to Acme Corporation",
      accountId: account.id,
      promisedBy: actorAccountId,
      dueAt: "2026-11-20T00:00:00.000Z",
      sourceRef: "confluence:demo-onboarding-decisions",
      sourceUrl: "",
    },
    actorAccountId
  );

  // candidate -> draft -> active (deliberate human path, simulated)
  let c = await deps.commitments.update(commitment.id, { ownerAccountId: actorAccountId }, actorAccountId);
  c = await deps.commitments.setStatus(c.id, "draft");
  c = await deps.commitments.setStatus(c.id, "active");

  const ev1 = await deps.evidence.create({
    commitmentId: c.id,
    source: "confluence",
    sourceId: "demo-onboarding-decisions",
    sourceUrl: "",
    excerpt: "We promise to deliver the revised onboarding workflow by November 20.",
    evidenceType: "promise",
    verificationStatus: "verified",
  });
  const ev2 = await deps.evidence.create({
    commitmentId: c.id,
    source: "jira",
    sourceId: "ONB-142",
    sourceUrl: "",
    excerpt: "Onboarding rebuild — delivery task",
    evidenceType: "delivery",
    verificationStatus: "unverified",
  });

  await deps.commitments.update(
    c.id,
    {
      evidenceIds: [ev1.id, ev2.id],
      relatedWorkIds: ["ONB-142"],
    },
    actorAccountId
  );

  // Related work snapshot (blocked, due after promise — mirrors real Jira state)
  await deps.relatedWork.upsertMany([
    {
      id: `${c.id}:ONB-142`,
      commitmentId: c.id,
      product: "jira",
      sourceId: "ONB-142",
      title: "Rebuild onboarding workflow",
      status: "Blocked",
      dueAt: "2026-11-24T00:00:00.000Z",
      url: "",
      isBlocked: true,
    },
  ]);

  await deps.baselines.capture({
    commitmentId: c.id,
    promisedTitle: c.title,
    promisedDescription: c.description,
    customerDeadline: c.dueAt,
    scopeSummary: c.description.slice(0, 280),
    promisedBy: c.promisedBy,
    ownerAccountId: c.ownerAccountId,
    sourceRef: c.sourceRef,
    sourceUrl: c.sourceUrl,
    capturedBy: actorAccountId,
  });

  // Risk snapshot
  const [evidence, relatedWork] = await Promise.all([
    deps.evidence.listByCommitment(c.id),
    deps.relatedWork.listByCommitment(c.id),
  ]);
  const result = evaluate({ commitment: { ...c, evidenceIds: [ev1.id, ev2.id], relatedWorkIds: ["ONB-142"] }, evidence, relatedWork });
  await deps.riskSnapshots.save({
    commitmentId: c.id,
    level: result.level,
    reasons: result.reasons,
    evaluatedAt: new Date().toISOString(),
    engineVersion: RISK_ENGINE_VERSION,
  });

  await deps.audit.record({
    entityType: "system",
    entityId: "seed-demo",
    action: "demo.seeded",
    actorAccountId,
    detail: { accountId: account.id, commitmentId: c.id },
  });

  return { seeded: true, accountId: account.id, commitmentId: c.id, risk: result.level };
}
