import type { AccountRepository } from "../../ports/account.repository";
import type { Account } from "../../domain/accounts/account.types";
import { getOne, newId, put, query } from "./forge-entity";

const ENTITY = "accounts";

export const forgeAccountRepository: AccountRepository = {
  async upsert(input) {
    const now = new Date().toISOString();
    if (input.id) {
      const existing = await getOne<Account>(ENTITY, input.id);
      if (existing) {
        const next = { ...existing, ...input, updatedAt: now };
        await put(ENTITY, next);
        return next;
      }
    }
    const byName = await this.findByName(input.name);
    if (byName) {
      const next = { ...byName, ...input, updatedAt: now };
      await put(ENTITY, next);
      return next;
    }
    const account: Account = {
      id: input.id ?? newId("acc"),
      name: input.name,
      domain: input.domain,
      externalRef: input.externalRef,
      tier: input.tier ?? "standard",
      ownerAccountId: input.ownerAccountId,
      createdAt: now,
      updatedAt: now,
    };
    await put(ENTITY, account);
    return account;
  },

  async get(id) {
    return getOne<Account>(ENTITY, id);
  },

  async findByName(name) {
    const results = await query<Account>(ENTITY, { index: "by-name", partition: [name] }, 1);
    return results[0] ?? null;
  },

  async list() {
    return query<Account>(ENTITY, { index: "name" }, 500);
  },
};
