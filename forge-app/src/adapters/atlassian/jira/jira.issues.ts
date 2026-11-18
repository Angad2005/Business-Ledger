import type { JiraGateway } from "../../../ports/jira.gateway";

// Re-export for port symmetry with the other adapters.
export type { JiraGateway };
export { createJiraGateway } from "./jira.client";
