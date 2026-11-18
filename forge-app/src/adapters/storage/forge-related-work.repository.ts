import type { RelatedWorkRepository } from "../../ports/related-work.repository";
import type { RelatedWork } from "../../domain/related-work/related-work.types";
import { WhereConditions } from "@forge/kvs";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "related-work";

export const forgeRelatedWorkRepository: RelatedWorkRepository = {
  async upsertMany(items) {
    for (const item of items) {
      const existing = await query<RelatedWork>(ENTITY, {
        index: "by-commitment",
        partition: [item.commitmentId],
        range: WhereConditions.equalTo(item.sourceId),
      }, 1);
      const record: RelatedWork = {
        ...item,
        id: existing[0]?.id ?? newId("work"),
      };
      await put(ENTITY, record);
    }
  },

  async listByCommitment(commitmentId) {
    return query<RelatedWork>(ENTITY, { index: "by-commitment", partition: [commitmentId] }, 200);
  },
};
