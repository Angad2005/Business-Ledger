export type AccountTier = "strategic" | "key" | "standard";

export interface Account {
  id: string;
  name: string;
  domain?: string;
  externalRef?: string; // e.g. JSM organization id, CRM id
  tier: AccountTier;
  ownerAccountId?: string;
  createdAt: string;
  updatedAt: string;
}
