import { callAtlassian, route } from "../atlassian-api";
import type { AuthContext } from "../atlassian-api";

export async function getAssigneeDisplayName(accountId: string, auth: AuthContext = "asApp"): Promise<string | undefined> {
  const res = await callAtlassian<{ displayName?: string }>(
    auth,
    "jira",
    route`/rest/api/3/user?accountId=${encodeURIComponent(accountId)}`
  );
  if (res.status >= 400) return undefined;
  return res.body.displayName;
}
