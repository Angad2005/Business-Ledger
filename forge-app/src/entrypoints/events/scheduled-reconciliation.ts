import { container } from "../../container";
import { reconcileRisks } from "../../application/risk/risk-service";

/** Nightly deterministic risk reconciliation across all active commitments. */
export async function scheduledReconciliation() {
  const c = container("asApp");
  const result = await reconcileRisks({
    commitments: c.commitments,
    evidence: c.evidence,
    relatedWork: c.relatedWork,
    riskSnapshots: c.riskSnapshots,
  });
  await c.audit.record({
    entityType: "system",
    entityId: "scheduled-reconciliation",
    action: "risk.reconciled",
    actorAccountId: "system:forge-trigger",
    detail: result,
  });
  return result;
}
