import type { Commitment, CommitmentStatus } from "./commitment.types";

/**
 * Commitment lifecycle — deliberately separate from risk level.
 *
 * candidate -> draft -> active -> fulfilled
 *                     \-> cancelled
 *
 * Incomplete extracted records must stay in candidate/draft and go through
 * human review; they are never silently promoted to active.
 */
const TRANSITIONS: Record<CommitmentStatus, CommitmentStatus[]> = {
  candidate: ["draft", "cancelled"],
  draft: ["active", "cancelled", "candidate"],
  active: ["fulfilled", "cancelled"],
  fulfilled: [],
  cancelled: ["candidate"], // reopen path only via explicit re-extract
};

export function canTransition(from: CommitmentStatus, to: CommitmentStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(commitment: Commitment, to: CommitmentStatus): void {
  if (!canTransition(commitment.status, to)) {
    throw new Error(
      `Invalid commitment transition: ${commitment.status} -> ${to} (id=${commitment.id})`
    );
  }
}

/** A candidate/draft may only become active once required fields exist. */
export function isReadyForActivation(c: Commitment): boolean {
  return Boolean(c.title?.trim()) && Boolean(c.accountId) && Boolean(c.ownerAccountId);
}

export function transition(commitment: Commitment, to: CommitmentStatus, now = new Date()): Commitment {
  assertTransition(commitment, to);
  if (to === "active" && !isReadyForActivation(commitment)) {
    throw new Error(
      `Commitment ${commitment.id} is missing required fields for activation (title, accountId, ownerAccountId)`
    );
  }
  return {
    ...commitment,
    status: to,
    version: commitment.version + 1,
    updatedAt: now.toISOString(),
  };
}
