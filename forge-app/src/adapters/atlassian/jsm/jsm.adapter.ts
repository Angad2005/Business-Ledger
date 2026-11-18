import type { JsmGateway } from "../../../ports/jsm.gateway";
import { callAtlassian, route } from "../atlassian-api";
import type { AuthContext } from "../atlassian-api";

/**
 * JSM adapter — intentionally minimal and NOT wired into the MVP path.
 * Forge multi-app compatibility does not currently support declaring JSM
 * alongside Jira/Confluence. Validate installation + scopes before enabling.
 * See docs/integrations/jsm-roadmap.md.
 */
export function createJsmGateway(auth: AuthContext = "asApp"): JsmGateway {
  return {
    async getRequest(issueKey) {
      const res = await callAtlassian<{
        key: string;
        fields: {
          summary: string;
          status: { name: string };
          organization?: { id: string };
          reporter?: { accountId: string };
          self: string;
        };
      }>(auth, "jira", route`/rest/servicedeskapi/request/${issueKey}`);
      if (res.status === 404 || res.status === 403) return null;
      if (res.status >= 400) throw new Error(`JSM getRequest ${issueKey} failed: ${res.status}`);
      const f = res.body.fields;
      return {
        key: res.body.key,
        summary: f.summary,
        status: f.status.name,
        organizationId: f.organization?.id,
        requestParticipants: f.reporter?.accountId ? [f.reporter.accountId] : [],
        url: f.self,
      };
    },
  };
}
