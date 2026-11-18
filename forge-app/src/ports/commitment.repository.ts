import type { Commitment, CommitmentDraft, CommitmentStatus } from "../domain/commitments/commitment.types";

export interface CommitmentRepository {
  create(draft: CommitmentDraft, actorAccountId: string): Promise<Commitment>;
  get(id: string): Promise<Commitment | null>;
  update(id: string, patch: Partial<Commitment>, actorAccountId: string): Promise<Commitment>;
  setStatus(id: string, status: CommitmentStatus): Promise<Commitment>;
  listByAccount(accountId: string): Promise<Commitment[]>;
  listByStatus(status: CommitmentStatus): Promise<Commitment[]>;
  listDueBefore(isoDate: string): Promise<Commitment[]>;
  listCandidates(): Promise<Commitment[]>;
  listAll(limit?: number): Promise<Commitment[]>;
}
