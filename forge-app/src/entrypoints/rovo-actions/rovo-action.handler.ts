import { runRovoAction } from "./action-dispatcher";

/** Forge rovo:action handler factory. `key` matches manifest action keys. */
export function rovoActionHandler(key: string) {
  return async (event: { payload?: Record<string, unknown> }, context?: { accountId?: string }) => {
    const payload = (event?.payload ?? event ?? {}) as Record<string, unknown>;
    return runRovoAction(key, payload, context);
  };
}
