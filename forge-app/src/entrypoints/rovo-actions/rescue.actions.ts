import { container } from "../../container";
import { runDriftDetection, listDrift, captureBaseline } from "../../application/drift/drift-service";
import type { DriftDeps } from "../../application/drift/drift-service";
import { generateRecoveryPlan, investigateCommitmentRelationships } from "../../application/recovery/recovery-service";
import type { RecoveryDeps } from "../../application/recovery/recovery-service";
import { getAccountExposure } from "../../application/accounts/account-exposure-service";
import { explainRisk } from "../../application/risk/risk-service";

function driftDeps(): DriftDeps {
  const c = container("asApp");
  return {
    commitments: c.commitments,
    baselines: c.baselines,
    drift: c.drift,
    evidence: c.evidence,
    relatedWork: c.relatedWork,
    audit: c.audit,
  };
}

function recoveryDeps(): RecoveryDeps {
  const c = container("asApp");
  return {
    recovery: c.recovery,
    drift: c.drift,
    commitments: c.commitments,
    proposals: c.proposals,
    audit: c.audit,
    relatedWork: c.relatedWork,
    jira: c.jira,
    graph: c.graph,
  };
}

/** investigate_drift — Promise Drift Radar for one commitment or portfolio. */
export async function investigateDriftAction(event: { payload?: { commitmentId?: string } }) {
  const commitmentId = event?.payload?.commitmentId;
  if (commitmentId) {
    const c = container("asApp");
    // ensure baseline exists, then detect
    const existing = await c.baselines.latestFor(commitmentId);
    if (!existing) await captureBaseline(driftDeps(), commitmentId, "rovo:promise-keeper");
    const result = await runDriftDetection(driftDeps(), commitmentId);
    const events = await listDrift(driftDeps(), commitmentId);
    const risk = await explainRisk(
      { commitments: c.commitments, evidence: c.evidence, relatedWork: c.relatedWork, riskSnapshots: c.riskSnapshots },
      commitmentId
    );
    return { commitmentId, drift: events, detected: result.detected.length, resolved: result.resolved, risk };
  }
  const open = await container("asApp").drift.listOpen(50);
  return { openDriftEvents: open };
}

/** get_customer_exposure — Account Exposure Map across the portfolio. */
export async function getCustomerExposureAction() {
  const c = container("asApp");
  return {
    exposure: await getAccountExposure({
      commitments: c.commitments,
      accounts: c.accounts,
      riskSnapshots: c.riskSnapshots,
    }),
  };
}

/** propose_recovery_plan — generate a recovery plan (pending approval). */
export async function proposeRecoveryPlanAction(event: {
  payload?: { commitmentId?: string };
  context?: { accountId?: string };
}) {
  const commitmentId = event?.payload?.commitmentId;
  if (!commitmentId) throw new Error("propose_recovery_plan requires commitmentId");
  const createdBy = event?.context?.accountId ?? "rovo:promise-keeper";
  return { plan: await generateRecoveryPlan(recoveryDeps(), commitmentId, createdBy) };
}

/** investigate_relationships — Teamwork Graph context for a commitment. */
export async function investigateRelationshipsAction(event: { payload?: { commitmentId?: string } }) {
  const commitmentId = event?.payload?.commitmentId;
  if (!commitmentId) throw new Error("investigate_relationships requires commitmentId");
  return investigateCommitmentRelationships(recoveryDeps(), commitmentId);
}
