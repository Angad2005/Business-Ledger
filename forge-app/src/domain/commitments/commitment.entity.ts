export type CommitmentStatus =
  | "candidate"
  | "draft"
  | "active"
  | "fulfilled"
  | "cancelled";

export interface Commitment {
  id: string;
  title: string;
  description: string;
  accountId?: string;
  ownerAccountId?: string;
  promisedBy?: string;
  dueAt?: string;
  status: CommitmentStatus;
  evidenceIds: string[];
  relatedWorkIds: string[];
  sourceRef?: string;
  sourceUrl?: string;
  createdBy: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}
