import type { ActionProposal } from "../domain/actions/action-proposal.entity";

export interface ActionProposalRepository {
  create(proposal: Omit<ActionProposal, "id" | "createdAt" | "status"> & { status?: ActionProposal["status"] }): Promise<ActionProposal>;
  get(id: string): Promise<ActionProposal | null>;
  update(id: string, patch: Partial<ActionProposal>): Promise<ActionProposal>;
  listByStatus(status: ActionProposal["status"]): Promise<ActionProposal[]>;
  listByCommitment(commitmentId: string): Promise<ActionProposal[]>;
}
