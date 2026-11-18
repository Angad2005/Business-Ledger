import type { ActionProposalRepository } from "../../ports/action-proposal.repository";
import type { ActionProposal } from "../../domain/actions/action-proposal.entity";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "action-proposals";

export const forgeActionProposalRepository: ActionProposalRepository = {
  async create(input) {
    const proposal: ActionProposal = {
      ...input,
      id: newId("act"),
      status: input.status ?? "pending",
      createdAt: new Date().toISOString(),
    };
    await put(ENTITY, proposal);
    return proposal;
  },

  async get(id) {
    return getOne<ActionProposal>(ENTITY, id);
  },

  async update(id, patch) {
    const existing = await getOne<ActionProposal>(ENTITY, id);
    if (!existing) throw new Error(`Action proposal not found: ${id}`);
    const next = { ...existing, ...patch };
    await put(ENTITY, next);
    return next;
  },

  async listByStatus(status) {
    return query<ActionProposal>(ENTITY, { index: "by-status", partition: [status] }, 200);
  },

  async listByCommitment(commitmentId) {
    return query<ActionProposal>(ENTITY, { index: "by-commitment", partition: [commitmentId] }, 200);
  },
};
