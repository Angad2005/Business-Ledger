import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { getLocalPreviewResponse } from "../../static/promise-ledger-ui/src/services/forge-bridge/local-preview";

const root = resolve(__dirname, "../../");
const strings = (f: string) =>
  [...readFileSync(resolve(root, f), "utf8").matchAll(/["']([\w:.-]+)["']/g)].map(m => m[1]);

describe("loading-loop guards", () => {
  it("resolver keys match between backend and UI", () => {
    const be = strings("src/entrypoints/resolvers/keys.ts");
    const ui = strings("static/promise-ledger-ui/src/services/forge-bridge/keys.ts");
    expect(ui.sort()).toEqual(be.sort());
  });

  it("UI build exists", () => {
    expect(existsSync(resolve(root, "static/promise-ledger-ui/dist/index.html"))).toBe(true);
  });

  it("built index.html uses relative asset paths", () => {
    const html = readFileSync(resolve(root, "static/promise-ledger-ui/dist/index.html"), "utf8");
    expect(html).not.toMatch(/(src|href)="\/assets\//); // must be ./assets/
  });

  it("Forge tunnel port matches the Custom UI dev server", () => {
    const manifest = readFileSync(resolve(root, "manifest.yml"), "utf8");
    const viteConfig = readFileSync(resolve(root, "static/promise-ledger-ui/vite.config.ts"), "utf8");
    expect(manifest).toMatch(/tunnel:\s*\n\s+port:\s*3000/);
    expect(viteConfig).toMatch(/port:\s*3000/);
  });

  it("local preview loads dashboard sample data without a Forge bridge", () => {
    expect(getLocalPreviewResponse("getDashboard")).toMatchObject({
      kpis: { total: 2, active: 1, candidates: 1 },
      atRiskCommitments: [{ id: "local-onboarding" }],
    });
  });

  it("local preview refuses write operations", () => {
    expect(() => getLocalPreviewResponse("createCommitment")).toThrow(/disabled in the local preview/);
  });

  it("manifest handlers are exported from index.ts", () => {
    const manifest = readFileSync(resolve(root, "manifest.yml"), "utf8");
    const handlers = [...manifest.matchAll(/handler:\s*index\.(\w+)/g)].map(m => m[1]);
    const index = readFileSync(resolve(root, "src/index.ts"), "utf8");
    handlers.forEach(h => expect(index).toContain(h));
  });
});
