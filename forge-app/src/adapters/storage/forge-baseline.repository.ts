import type { BaselineRepository } from "../../ports/baseline.repository";
import type { CommitmentBaseline } from "../../domain/baselines/baseline.types";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "commitment-baselines";

export const forgeBaselineRepository: BaselineRepository = {
  async capture(input) {
    const existing = await this.latestFor(input.commitmentId);
    const baseline: CommitmentBaseline = {
      ...input,
      id: newId("base"),
      version: (existing?.version ?? 0) + 1,
      capturedAt: input.capturedAt ?? new Date().toISOString(),
    };
    await put(ENTITY, baseline);
    return baseline;
  },

  async latestFor(commitmentId) {
    const results = await query<CommitmentBaseline>(ENTITY, { index: "by-commitment", partition: [commitmentId] }, 10);
    results.sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));
    return results[0] ?? null;
  },
};
