export type EvidenceSource = "jira" | "confluence" | "jsm" | "manual";

export type EvidenceType = "promise" | "decision" | "delivery" | "blocker";

export type VerificationStatus = "unverified" | "verified" | "stale" | "rejected";

export interface Evidence {
  id: string;
  commitmentId: string;
  source: EvidenceSource;
  sourceId: string;
  sourceUrl: string;
  excerpt?: string;
  sourceUpdatedAt?: string;
  capturedAt: string;
  evidenceType: EvidenceType;
  verificationStatus: VerificationStatus;
}
