import { getForgeContext } from "../services/forge-bridge/bridge";

/** Initialize Forge Custom UI context (theme, locale, extension data). */
export async function initForgeContext() {
  try {
    return await getForgeContext();
  } catch {
    // Outside Forge (e.g. vite dev) — return null and render read-only shell.
    return null;
  }
}
