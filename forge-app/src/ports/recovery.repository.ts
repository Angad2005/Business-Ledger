import type { RecoveryPlan } from "../domain/recovery/recovery.types";

export interface RecoveryRepository {
  save(plan: RecoveryPlan): Promise<RecoveryPlan>;
  get(id: string): Promise<RecoveryPlan | null>;
  latestFor(commitmentId: string): Promise<RecoveryPlan | null>;
  listByStatus(status: RecoveryPlan["status"]): Promise<RecoveryPlan[]>;
}
