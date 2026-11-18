import type { AuditEvent } from "../domain/audit/audit-event.entity";

export interface AuditRepository {
  record(event: Omit<AuditEvent, "id" | "createdAt">): Promise<AuditEvent>;
  listByEntity(entityId: string, limit?: number): Promise<AuditEvent[]>;
}
