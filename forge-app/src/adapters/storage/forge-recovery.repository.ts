import type { RecoveryRepository } from "../../ports/recovery.repository";
import type { RecoveryPlan } from "../../domain/recovery/recovery.types";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "recovery-plans";

export const forgeRecoveryRepository: RecoveryRepository = {
  async save(plan) {
    const record: RecoveryPlan = { ...plan, id: plan.id ?? newId("rec") };
    await put(ENTITY, record);
    return record;
  },

  async get(id) {
    return getOne<RecoveryPlan>(ENTITY, id);
  },

  async latestFor(commitmentId) {
    const results = await query<RecoveryPlan>(ENTITY, { index: "by-commitment", partition: [commitmentId] }, 10);
    results.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return results[0] ?? null;
  },

  async listByStatus(status) {
    return query<RecoveryPlan>(ENTITY, { index: "by-status", partition: [status] }, 200);
  },
};
