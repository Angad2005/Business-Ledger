import type { DriftEvent } from "../domain/drift/drift.types";

export interface DriftRepository {
  save(event: DriftEvent): Promise<DriftEvent>;
  listByCommitment(commitmentId: string): Promise<DriftEvent[]>;
  listOpen(limit?: number): Promise<DriftEvent[]>;
  resolve(id: string, resolvedBy: string): Promise<DriftEvent>;
  /** Check whether an equivalent unresolved drift already exists (dedup). */
  findDuplicate(commitmentId: string, kind: string, summary: string): Promise<DriftEvent | null>;
}
