import type { CommitmentDraft } from "./commitment.types";

/**
 * Validation policy for commitment creation/update.
 * Candidates may be incomplete; drafts slightly less so; activation is gated
 * by commitment.lifecycle.isReadyForActivation.
 */
export interface ValidationIssue {
  field: string;
  message: string;
}

export function validateDraft(draft: CommitmentDraft): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!draft.title?.trim()) {
    issues.push({ field: "title", message: "Commitment title is required" });
  }
  if (draft.dueAt && Number.isNaN(Date.parse(draft.dueAt))) {
    issues.push({ field: "dueAt", message: "dueAt must be a valid ISO date" });
  }
  return issues;
}
