import type { RelatedWork } from "../domain/related-work/related-work.types";

export interface RelatedWorkRepository {
  upsertMany(items: RelatedWork[]): Promise<void>;
  listByCommitment(commitmentId: string): Promise<RelatedWork[]>;
}
