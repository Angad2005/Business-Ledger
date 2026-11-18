import type { RiskSnapshotRepository } from "../../ports/risk.repository";
import type { RiskAssessment } from "../../domain/risk/risk.types";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "risk-snapshots";

export const forgeRiskSnapshotRepository: RiskSnapshotRepository = {
  async save(input) {
    const assessment: RiskAssessment = { ...input, id: input.id ?? newId("risk") };
    await put(ENTITY, assessment);
    return assessment;
  },

  async latestFor(commitmentId) {
    const results = await query<RiskAssessment>(
      ENTITY,
      { index: "by-commitment", partition: [commitmentId] },
      1
    );
    // query order isn't guaranteed; sort defensively
    results.sort((a, b) => b.evaluatedAt.localeCompare(a.evaluatedAt));
    return results[0] ?? null;
  },

  async latestForMany(commitmentIds) {
    const map = new Map<string, RiskAssessment>();
    await Promise.all(
      commitmentIds.map(async (id) => {
        const latest = await this.latestFor(id);
        if (latest) map.set(id, latest);
      })
    );
    return map;
  },
};
