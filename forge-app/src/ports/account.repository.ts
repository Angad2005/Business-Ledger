import type { Account } from "../domain/accounts/account.types";

export interface AccountRepository {
  upsert(account: Omit<Account, "id" | "createdAt" | "updatedAt"> & { id?: string }): Promise<Account>;
  get(id: string): Promise<Account | null>;
  findByName(name: string): Promise<Account | null>;
  list(): Promise<Account[]>;
}
