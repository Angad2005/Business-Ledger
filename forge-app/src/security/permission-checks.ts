const PERMISSION_GROUPS: Record<string, string[]> = {
  "commitment.read": ["atlassian-user"],
  "commitment.write": ["atlassian-user"],
  "action.approve": ["atlassian-user"],
  "account.admin": ["atlassian-admin"],
};

export function groupsFor(permission: keyof typeof PERMISSION_GROUPS): string[] {
  return PERMISSION_GROUPS[permission] ?? [];
}
