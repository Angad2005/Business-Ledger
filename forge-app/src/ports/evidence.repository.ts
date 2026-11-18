import type { Evidence } from "../domain/evidence/evidence.types";

export interface EvidenceRepository {
  create(evidence: Omit<Evidence, "id" | "capturedAt"> & { capturedAt?: string }): Promise<Evidence>;
  get(id: string): Promise<Evidence | null>;
  listByCommitment(commitmentId: string): Promise<Evidence[]>;
  setVerificationStatus(id: string, status: Evidence["verificationStatus"]): Promise<Evidence>;
}
