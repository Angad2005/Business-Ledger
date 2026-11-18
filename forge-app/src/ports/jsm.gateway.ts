/**
 * Future adapter port — JSM is intentionally outside the MVP critical path
 * because Forge multi-app compatibility does not currently list JSM.
 * See docs/integrations/jsm-roadmap.md.
 */
export interface JsmGateway {
  getRequest(issueKey: string): Promise<{
    key: string;
    summary: string;
    status: string;
    organizationId?: string;
    requestParticipants: string[];
    url: string;
  } | null>;
}
