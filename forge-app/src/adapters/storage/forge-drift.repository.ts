import type { DriftRepository } from "../../ports/drift.repository";
import type { DriftEvent } from "../../domain/drift/drift.types";
import { Filter, FilterConditions } from "@forge/kvs";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "drift-events";

export const forgeDriftRepository: DriftRepository = {
  async save(event) {
    const record: DriftEvent = { ...event, id: event.id ?? newId("drift") };
    await put(ENTITY, record);
    return record;
  },

  async listByCommitment(commitmentId) {
    const results = await query<DriftEvent>(ENTITY, { index: "by-commitment", partition: [commitmentId] }, 200);
    return results.sort((a, b) => b.detectedAt.localeCompare(a.detectedAt));
  },

  async listOpen(limit = 200) {
    const results = await query<DriftEvent>(ENTITY, { index: "by-detected" }, limit * 2);
    return results
      .filter((r) => !r.resolvedAt)
      .sort((a, b) => {
        const sev = { critical: 0, warning: 1, info: 2 } as const;
        return (sev[a.severity] ?? 3) - (sev[b.severity] ?? 3);
      })
      .slice(0, limit);
  },

  async resolve(id, resolvedBy) {
    const existing = await getOne<DriftEvent>(ENTITY, id);
    if (!existing) throw new Error(`Drift event not found: ${id}`);
    const next = { ...existing, resolvedAt: new Date().toISOString(), resolvedBy };
    await put(ENTITY, next);
    return next;
  },

  async findDuplicate(commitmentId, kind, summary) {
    const results = await query<DriftEvent>(ENTITY, {
      index: "by-commitment",
      partition: [commitmentId],
      filters: new Filter<DriftEvent>()
        .and("kind", FilterConditions.equalTo(kind))
        .and("summary", FilterConditions.equalTo(summary)),
    }, 5);
    return results.find((r) => !r.resolvedAt) ?? null;
  },
};
