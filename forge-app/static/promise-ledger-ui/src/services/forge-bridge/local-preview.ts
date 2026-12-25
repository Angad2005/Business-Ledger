import { RESOLVER_KEYS } from "./keys";
import type {
  Commitment,
  DashboardData,
  DriftEvent,
  Passport,
  RiskAssessment,
} from "../../types";

const commitment: Commitment = {
  id: "local-onboarding",
  title: "Deliver revised onboarding workflow",
  description: "Local preview data for the Acme onboarding commitment.",
  accountId: "acc_acme",
  ownerAccountId: "user_lead",
  promisedBy: "user_lead",
  dueAt: "2027-01-20T00:00:00.000Z",
  status: "active",
  evidenceIds: [],
  relatedWorkIds: ["ONB-142"],
  sourceRef: "jira:ONB-142",
  sourceUrl: "https://example.atlassian.net/browse/ONB-142",
  createdBy: "local-preview",
  version: 1,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const candidate: Commitment = {
  ...commitment,
  id: "local-candidate",
  title: "Prepare customer migration checklist",
  description: "An unverified candidate shown only in the local preview.",
  status: "candidate",
  sourceRef: undefined,
  sourceUrl: undefined,
  relatedWorkIds: [],
};

const commitments = [commitment, candidate];

const risk: RiskAssessment = {
  id: "local-risk-onboarding",
  commitmentId: commitment.id,
  level: "at_risk",
  reasons: [
    {
      code: "R003",
      description: "The linked Jira issue is blocked.",
      summary: "Related Jira work is blocked",
      severity: "high",
      evidenceIds: [],
    },
  ],
  evaluatedAt: "2026-12-25T00:00:00.000Z",
  engineVersion: "local-preview",
};

const driftEvent: DriftEvent = {
  id: "local-drift-onboarding",
  commitmentId: commitment.id,
  kind: "blocker",
  severity: "warning",
  summary: "The linked Jira work is blocked.",
  details: {},
  refs: ["ONB-142"],
  detectedAt: "2026-12-25T00:00:00.000Z",
};

const dashboard: DashboardData = {
  kpis: {
    total: commitments.length,
    active: 1,
    candidates: 1,
    atRisk: 1,
    overdue: 0,
    pendingActions: 0,
  },
  atRiskCommitments: [
    {
      id: commitment.id,
      title: commitment.title,
      dueAt: commitment.dueAt,
      risk: risk.level,
    },
  ],
  upcomingDeadlines: [
    {
      id: commitment.id,
      title: commitment.title,
      dueAt: commitment.dueAt,
      status: commitment.status,
    },
  ],
};

const passport: Passport = {
  commitment,
  evidence: [],
  relatedWork: [],
  risk,
  auditTrail: [],
  actions: [],
  baseline: {
    id: "local-baseline-onboarding",
    commitmentId: commitment.id,
    promisedTitle: commitment.title,
    promisedDescription: commitment.description,
    customerDeadline: commitment.dueAt,
    scopeSummary: "Revised onboarding workflow",
    sourceRef: commitment.sourceRef,
    sourceUrl: commitment.sourceUrl,
    version: 1,
    capturedAt: "2026-12-01T00:00:00.000Z",
    capturedBy: "local-preview",
  },
  driftEvents: [driftEvent],
  recoveryPlan: null,
};

const account = {
  id: "acc_acme",
  name: "Acme Corporation",
  domain: "acme.example",
  tier: "enterprise",
};

export function getLocalPreviewResponse(
  key: string,
  payload: Record<string, unknown> = {},
): unknown {
  switch (key) {
    case RESOLVER_KEYS.dashboard:
      return dashboard;
    case RESOLVER_KEYS.commitmentList:
      return commitments.filter((item) => {
        const statusMatches = !payload.status || item.status === payload.status;
        const accountMatches = !payload.accountId || item.accountId === payload.accountId;
        return statusMatches && accountMatches;
      });
    case RESOLVER_KEYS.commitmentGet:
    case RESOLVER_KEYS.passport:
      return passport;
    case RESOLVER_KEYS.riskExplain:
    case RESOLVER_KEYS.riskEvaluate:
      return payload.commitmentId === candidate.id ? null : risk;
    case RESOLVER_KEYS.evidenceList:
      return [];
    case RESOLVER_KEYS.accountOverview:
      return { account: payload.accountId === account.id ? account : null };
    case RESOLVER_KEYS.actionListPending:
    case RESOLVER_KEYS.actionList:
    case RESOLVER_KEYS.graphRelations:
    case RESOLVER_KEYS.recoveryList:
    case RESOLVER_KEYS.exposure:
      return [];
    case RESOLVER_KEYS.driftRadar:
      return [
        {
          ...driftEvent,
          commitmentTitle: commitment.title,
          dueAt: commitment.dueAt,
          accountId: commitment.accountId,
        },
      ];
    case RESOLVER_KEYS.driftList:
      return payload.commitmentId === commitment.id ? [driftEvent] : [];
    case RESOLVER_KEYS.investigate:
      return { relationships: [], people: [] };
    case RESOLVER_KEYS.issuePanel:
      return { issueKey: payload.issueKey ?? null, commitments: [] };
    case RESOLVER_KEYS.commitmentCreate:
    case RESOLVER_KEYS.commitmentUpdate:
    case RESOLVER_KEYS.commitmentSetStatus:
    case RESOLVER_KEYS.candidateExtract:
    case RESOLVER_KEYS.evidenceAttach:
    case RESOLVER_KEYS.accountUpsert:
    case RESOLVER_KEYS.actionApprove:
    case RESOLVER_KEYS.actionReject:
    case RESOLVER_KEYS.actionExecute:
    case RESOLVER_KEYS.baselineCapture:
    case RESOLVER_KEYS.driftDetect:
    case RESOLVER_KEYS.recoveryGenerate:
    case RESOLVER_KEYS.recoveryDecide:
    case RESOLVER_KEYS.seedDemo:
      throw new Error("Actions are disabled in the local preview. Open the app in Jira to use Forge features.");
    default:
      throw new Error(`Resolver "${key}" is not available in the local preview.`);
  }
}
