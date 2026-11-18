import { container } from "../../container";
import { getCommitment, listCommitments } from "../../application/commitments/create-commitment";
import { explainRisk } from "../../application/risk/risk-service";
import { retrieveEvidence } from "../../application/evidence/evidence-service";
import type { CommitmentDeps } from "../../application/commitments/create-commitment";
import type { RiskDeps } from "../../application/risk/risk-service";

/**
 * Rovo action handlers. Each Forge function receives (event, context);
 * `event` carries the action input payload. All delegate to application
 * use-cases — identical logic to dashboard/MCP paths.
 */
function deps() {
  const c = container("asApp");
  const commitmentDeps: CommitmentDeps = {
    commitments: c.commitments,
    evidence: c.evidence,
    riskSnapshots: c.riskSnapshots,
    relatedWork: c.relatedWork,
    audit: c.audit,
  };
  const riskDeps: RiskDeps = {
    commitments: c.commitments,
    evidence: c.evidence,
    relatedWork: c.relatedWork,
    riskSnapshots: c.riskSnapshots,
  };
  return { c, commitmentDeps, riskDeps };
}

export async function getCommitmentAction(event: { payload?: { id?: string } }) {
  const { commitmentDeps, riskDeps, c } = deps();
  const id = event?.payload?.id;
  if (!id) throw new Error("get_commitment requires payload.id");
  const commitment = await getCommitment(commitmentDeps, id);
  if (!commitment) return { found: false };
  const [risk, evidence, relatedWork] = await Promise.all([
    explainRisk(riskDeps, id),
    retrieveEvidence({ evidence: c.evidence, commitments: c.commitments, audit: c.audit }, id),
    c.relatedWork.listByCommitment(id),
  ]);
  return { found: true, commitment, risk, evidence, relatedWork };
}

export async function searchCommitmentsAction(event: { payload?: { query?: string; status?: string; limit?: number } }) {
  const { commitmentDeps } = deps();
  const { query: q, status, limit = 25 } = event?.payload ?? {};
  let items = await listCommitments(commitmentDeps, { status: status as never });
  if (q) {
    const needle = q.toLowerCase();
    items = items.filter(
      (c) =>
        c.title.toLowerCase().includes(needle) ||
        c.description.toLowerCase().includes(needle) ||
        c.sourceRef?.toLowerCase().includes(needle)
    );
  }
  return { commitments: items.slice(0, limit) };
}

export async function getAccountRisksAction(event: { payload?: { accountId?: string } }) {
  const { commitmentDeps, riskDeps } = deps();
  const accountId = event?.payload?.accountId;
  const commitments = accountId
    ? await commitmentDeps.commitments.listByAccount(accountId)
    : await commitmentDeps.commitments.listAll();
  const active = commitments.filter((c) => !["fulfilled", "cancelled"].includes(c.status));
  const risks = await Promise.all(active.map((c) => explainRisk(riskDeps, c.id)));
  return {
    accountId: accountId ?? null,
    risks: active.map((c, i) => ({
      commitmentId: c.id,
      title: c.title,
      dueAt: c.dueAt,
      risk: risks[i],
    })),
  };
}

export async function explainRiskAction(event: { payload?: { commitmentId?: string } }) {
  const { riskDeps } = deps();
  const commitmentId = event?.payload?.commitmentId;
  if (!commitmentId) throw new Error("explain_risk requires payload.commitmentId");
  return { risk: await explainRisk(riskDeps, commitmentId) };
}

export async function listRelatedWorkAction(event: { payload?: { commitmentId?: string } }) {
  const { c } = deps();
  const commitmentId = event?.payload?.commitmentId;
  if (!commitmentId) throw new Error("list_related_work requires payload.commitmentId");
  return { relatedWork: await c.relatedWork.listByCommitment(commitmentId) };
}
