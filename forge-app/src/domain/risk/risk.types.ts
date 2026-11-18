export type RiskLevel = "clear" | "watch" | "at_risk" | "overdue";

export type RiskSeverity = "low" | "medium" | "high";

export interface RiskReason {
  code: string;
  description: string;
  severity: RiskSeverity;
  evidenceIds: string[];
}

export interface RiskAssessment {
  id: string;
  commitmentId: string;
  level: RiskLevel;
  reasons: RiskReason[];
  evaluatedAt: string;
  engineVersion: string;
}

/** Precedence: overdue > at_risk > watch > clear */
export const RISK_PRECEDENCE: Record<RiskLevel, number> = {
  clear: 0,
  watch: 1,
  at_risk: 2,
  overdue: 3,
};

export function maxRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  return RISK_PRECEDENCE[a] >= RISK_PRECEDENCE[b] ? a : b;
}
