import type { CommitmentBaseline } from "../domain/baselines/baseline.types";

export interface BaselineRepository {
  capture(baseline: Omit<CommitmentBaseline, "id" | "version" | "capturedAt"> & { capturedAt?: string }): Promise<CommitmentBaseline>;
  latestFor(commitmentId: string): Promise<CommitmentBaseline | null>;
}
