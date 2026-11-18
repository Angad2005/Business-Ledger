import type { UserContext } from "./authorization";

/**
 * Tenant isolation: Forge entities are already scoped per-installation,
 * but we additionally assert that actors only touch records they created or
 * that are shared workspace records. Commitment records are workspace-shared
 * by design (a business promise is org-visible); evidence content access is
 * delegated to the underlying Atlassian permissions via asUser calls.
 */
export function assertCanReadCommitment(_user: UserContext, _commitmentCreatedBy: string): void {
  // Workspace-shared read model — no per-user restriction for MVP.
  // Tighten here if customer-confidential commitments are introduced.
}

export function assertCanMutateCommitment(user: UserContext, commitment: { createdBy?: string; ownerAccountId?: string }): void {
  // MVP policy: any licensed user may update shared commitments.
  // TODO(security): restrict to owner/creator/admin once roles are modelled.
  void user;
  void commitment;
}
