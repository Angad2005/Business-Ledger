import { view } from "@forge/bridge";

/** Initialize Forge Custom UI context (theme, locale, extension data). */
export async function initForgeContext() {
  try {
    const context = await view.getContext();
    return context;
  } catch {
    // Outside Forge (e.g. vite dev) — return null and render read-only shell.
    return null;
  }
}
