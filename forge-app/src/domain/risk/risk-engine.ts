import type { Commitment } from "../commitments/commitment.types";
import type { Evidence } from "../evidence/evidence.types";
import type { RelatedWork } from "../related-work/related-work.types";
import type { RiskLevel, RiskReason } from "./risk.types";

export const RISK_ENGINE_VERSION = "1.0.0";

export interface RiskContext {
  commitment: Commitment;
  evidence: Evidence[];
  relatedWork: RelatedWork[];
  now?: Date;
}

export interface RiskRuleResult {
  level: RiskLevel;
  reasons: RiskReason[];
}

export type RiskRule = (ctx: RiskContext) => RiskReason | null;
