import type { Account } from "../../domain/accounts/account.types";
import type { AccountRepository } from "../../ports/account.repository";
import type { AuditRepository } from "../../ports/audit.repository";

export interface AccountDeps {
  accounts: AccountRepository;
  audit: AuditRepository;
}

export async function upsertAccount(
  deps: AccountDeps,
  input: Parameters<AccountRepository["upsert"]>[0],
  actorAccountId: string
): Promise<Account> {
  const account = await deps.accounts.upsert(input);
  await deps.audit.record({
    entityType: "account",
    entityId: account.id,
    action: "account.upserted",
    actorAccountId,
    detail: { name: account.name },
  });
  return account;
}

export async function getAccountOverview(deps: AccountDeps, accountId: string) {
  const account = await deps.accounts.get(accountId);
  return { account };
}
