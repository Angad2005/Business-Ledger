import type { RiskAssessment } from "../domain/risk/risk.types";

export interface RiskSnapshotRepository {
  save(assessment: Omit<RiskAssessment, "id"> & { id?: string }): Promise<RiskAssessment>;
  latestFor(commitmentId: string): Promise<RiskAssessment | null>;
  latestForMany(commitmentIds: string[]): Promise<Map<string, RiskAssessment>>;
}
