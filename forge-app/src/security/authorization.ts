/**
 * Authorization helpers.
 * Forge resolvers receive a `context` with the invoking user's accountId.
 * Authorization decisions are ALWAYS made here/backend — never in React.
 */
export interface UserContext {
  accountId: string;
  displayName?: string;
  isAdmin?: boolean;
}

export function requireUser(context: { accountId?: string } | undefined): UserContext {
  const accountId = context?.accountId;
  if (!accountId) {
    throw new Error("Unauthenticated: no invoking user on Forge context");
  }
  return { accountId };
}

/** Admin-only operations (e.g. changing verification policy). */
export function requireAdmin(user: UserContext, isAdmin: boolean): void {
  if (!isAdmin) {
    throw new Error(`Forbidden: user ${user.accountId} lacks admin permission`);
  }
}
