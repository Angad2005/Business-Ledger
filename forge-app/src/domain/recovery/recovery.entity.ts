import type { RecoveryPlan, RecoveryStep } from "./recovery.types";

export type { RecoveryPlan, RecoveryStep, RecoveryPlanStatus, RecoveryStepKind, RecoveryStepStatus } from "./recovery.types";

/** Only pending_approval plans can be decided. */
export function canDecidePlan(plan: RecoveryPlan): boolean {
  return plan.status === "pending_approval";
}
