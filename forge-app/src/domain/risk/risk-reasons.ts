/** Human-readable explanations for each deterministic risk rule. */
export const RISK_REASON_TEXT: Record<string, string> = {
  R001: "The promised deadline has passed and the commitment is not fulfilled.",
  R002: "No responsible owner is assigned.",
  R003: "A linked Jira issue is blocked.",
  R004: "Related work is scheduled beyond the customer promise deadline.",
  R005: "Required delivery evidence is missing.",
  R006: "Source evidence is outdated and may no longer reflect reality.",
  R007: "The deadline is approaching while related work remains unfinished.",
};
