import { handleResolver } from "./dashboard.resolver";

// Thin per-domain resolver modules; all dispatch through the shared handler.
export const commitmentResolver = (key: string, payload: Record<string, unknown>, context?: { accountId?: string }) =>
  handleResolver(key, payload, context);
export const accountResolver = commitmentResolver;
export const evidenceResolver = commitmentResolver;
export const riskResolver = commitmentResolver;
