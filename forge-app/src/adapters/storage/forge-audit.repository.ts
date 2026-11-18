import type { AuditRepository } from "../../ports/audit.repository";
import type { AuditEvent } from "../../domain/audit/audit-event.entity";
import { newId, put, query } from "./forge-entity";

const ENTITY = "audit-events";

export const forgeAuditRepository: AuditRepository = {
  async record(input) {
    const event: AuditEvent = {
      ...input,
      id: newId("aud"),
      createdAt: new Date().toISOString(),
    };
    await put(ENTITY, event);
    return event;
  },

  async listByEntity(entityId, limit = 100) {
    const results = await query<AuditEvent>(ENTITY, { index: "by-entity", partition: [entityId] }, limit);
    results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return results;
  },
};
