#!/usr/bin/env node
// Trace direct TypeScript imports of a file (one level deep).
// Usage: node tools/context-engine/trace-dependencies.mjs forge-app/src/domain/risk/risk-rules.ts
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";

const ROOT = resolve(new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const target = process.argv[2];
if (!target) { console.error("usage: trace-dependencies.mjs <file>"); process.exit(1); }

const abs = join(ROOT, target);
if (!existsSync(abs)) { console.error(`not found: ${target}`); process.exit(1); }

const src = readFileSync(abs, "utf8");
const imports = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);

for (const imp of imports) {
  if (!imp.startsWith(".")) { console.log(`external\t${imp}`); continue; }
  const base = resolve(dirname(abs), imp);
  const candidates = [base + ".ts", base + ".tsx", join(base, "index.ts")];
  const found = candidates.find(existsSync);
  console.log(`${found ? "local" : "unresolved"}\t${imp}${found ? ` -> ${found.slice(ROOT.length + 1)}` : ""}`);
}
