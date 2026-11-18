import type { Evidence } from "./evidence.types";

export type { Evidence };
export type { EvidenceSource, EvidenceType, VerificationStatus } from "./evidence.types";

/** Evidence must point back to a real source; excerpts are minimal by policy. */
export const MAX_EXCERPT_LENGTH = 500;

export function truncateExcerpt(text: string | undefined): string | undefined {
  if (!text) return undefined;
  return text.length > MAX_EXCERPT_LENGTH ? `${text.slice(0, MAX_EXCERPT_LENGTH)}…` : text;
}
