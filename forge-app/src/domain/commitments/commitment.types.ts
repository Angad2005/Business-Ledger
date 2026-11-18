export type CommitmentStatus =
  | "candidate"
  | "draft"
  | "active"
  | "fulfilled"
  | "cancelled";

export const COMMITMENT_STATUSES: CommitmentStatus[] = [
  "candidate",
  "draft",
  "active",
  "fulfilled",
  "cancelled",
];

export interface Commitment {
  id: string;
  title: string;
  description: string;
  accountId?: string;
  ownerAccountId?: string;
  promisedBy?: string;
  dueAt?: string; // ISO date string
  status: CommitmentStatus;
  evidenceIds: string[];
  relatedWorkIds: string[];
  sourceRef?: string; // e.g. "jira:ONB-142" or "confluence:12345"
  sourceUrl?: string;
  createdBy: string; // Atlassian accountId of creator
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CommitmentDraft {
  title: string;
  description?: string;
  accountId?: string;
  ownerAccountId?: string;
  promisedBy?: string;
  dueAt?: string;
  sourceRef?: string;
  sourceUrl?: string;
}
