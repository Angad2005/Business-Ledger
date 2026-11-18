import type { UserContext } from "./authorization";

export function fromForgeContext(context: { accountId?: string; email?: string } | undefined): UserContext | null {
  if (!context?.accountId) return null;
  return { accountId: context.accountId };
}
