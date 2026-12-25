import { RESOLVER_KEYS } from "./keys";
import { getLocalPreviewResponse } from "./local-preview";

/** Use read-only sample responses outside Jira and the Forge resolver inside it. */
export function isLocalPreview(): boolean {
  return typeof window !== "undefined" && window.self === window.top;
}

export async function getForgeContext() {
  if (isLocalPreview()) return null;
  const { view } = await import("@forge/bridge");
  return view.getContext();
}

export async function call<T = unknown>(key: string, payload: Record<string, unknown> = {}): Promise<T> {
  if (isLocalPreview()) return getLocalPreviewResponse(key, payload) as T;
  const { invoke } = await import("@forge/bridge");
  return (await invoke(key, payload)) as T;
}

export const api = {
  dashboard: () => call<import("../../types").DashboardData>(RESOLVER_KEYS.dashboard),
  listCommitments: (filter?: { status?: string; accountId?: string }) =>
    call<import("../../types").Commitment[]>(RESOLVER_KEYS.commitmentList, filter ?? {}),
  getPassport: (id: string) =>
    call<import("../../types").Passport | null>(RESOLVER_KEYS.commitmentGet, { id }),
  createCommitment: (draft: Record<string, unknown>) =>
    call<import("../../types").Commitment>(RESOLVER_KEYS.commitmentCreate, { draft }),
  setStatus: (id: string, status: string) =>
    call<import("../../types").Commitment>(RESOLVER_KEYS.commitmentSetStatus, { id, status }),
  extractCandidates: (source: { kind: "jira" | "confluence"; id: string }) =>
    call<import("../../types").Commitment[]>(RESOLVER_KEYS.candidateExtract, { source }),
  evaluateRisk: (commitmentId: string) =>
    call<import("../../types").RiskAssessment | null>(RESOLVER_KEYS.riskEvaluate, { commitmentId }),
  explainRisk: (commitmentId: string) =>
    call<import("../../types").RiskAssessment | null>(RESOLVER_KEYS.riskExplain, { commitmentId }),
  listEvidence: (commitmentId: string) =>
    call<import("../../types").Evidence[]>(RESOLVER_KEYS.evidenceList, { commitmentId }),
  pendingActions: () =>
    call<import("../../types").ActionProposal[]>(RESOLVER_KEYS.actionListPending),
  approveAction: (proposalId: string) =>
    call<import("../../types").ActionProposal>(RESOLVER_KEYS.actionApprove, { proposalId }),
  rejectAction: (proposalId: string) =>
    call<import("../../types").ActionProposal>(RESOLVER_KEYS.actionReject, { proposalId }),
  executeAction: (proposalId: string) =>
    call<import("../../types").ActionProposal>(RESOLVER_KEYS.actionExecute, { proposalId }),
  graphRelations: (kind: "issue" | "page", id: string) =>
    call<import("../../types").GraphRelationship[]>(RESOLVER_KEYS.graphRelations, { kind, id }),
  detectDrift: (commitmentId: string) =>
    call<{ detected: unknown[]; resolved: number }>(RESOLVER_KEYS.driftDetect, { commitmentId }),
  driftRadar: () =>
    call<(import("../../types").DriftEvent & { commitmentTitle?: string; dueAt?: string; accountId?: string })[]>(RESOLVER_KEYS.driftRadar),
  listDrift: (commitmentId: string) =>
    call<import("../../types").DriftEvent[]>(RESOLVER_KEYS.driftList, { commitmentId }),
  generateRecoveryPlan: (commitmentId: string) =>
    call<import("../../types").RecoveryPlan>(RESOLVER_KEYS.recoveryGenerate, { commitmentId }),
  recoveryPlans: (status?: string) =>
    call<import("../../types").RecoveryPlan[]>(RESOLVER_KEYS.recoveryList, { status }),
  decideRecoveryPlan: (planId: string, approve: boolean) =>
    call<import("../../types").RecoveryPlan>(RESOLVER_KEYS.recoveryDecide, { planId, approve }),
  accountExposure: () =>
    call<import("../../types").AccountExposure[]>(RESOLVER_KEYS.exposure),
  investigate: (commitmentId: string) =>
    call<{ relationships: import("../../types").GraphRelationship[]; people: { accountId: string }[] }>(
      RESOLVER_KEYS.investigate, { commitmentId }),
  issuePanel: (issueKey: string) =>
    call<{ issueKey: string | null; commitments: { id: string; title: string; status: string; dueAt?: string; risk: string | null }[] }>(
      RESOLVER_KEYS.issuePanel, { issueKey }),
  actionProposals: (status?: string) =>
    call<import("../../types").ActionProposal[]>(RESOLVER_KEYS.actionList, { status }),
  seedDemo: () => call<Record<string, unknown>>(RESOLVER_KEYS.seedDemo),
};
