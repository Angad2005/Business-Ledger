export interface AuditEvent {
  id: string;
  entityType: string; // "commitment" | "action-proposal" | "evidence" | ...
  entityId: string;
  action: string; // e.g. "commitment.created", "action.approved", "risk.evaluated"
  actorAccountId: string;
  detail?: Record<string, unknown>;
  createdAt: string;
}
