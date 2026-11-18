#!/usr/bin/env node
// Verify that context-map scopes resolve to real files.
import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";
import YAML from "yaml";

const ROOT = resolve(new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const map = YAML.parse(readFileSync(join(ROOT, "docs/context/context-map.yml"), "utf8"));

let failures = 0;
function check(file) {
  if (!existsSync(join(ROOT, file))) {
    console.error(`MISSING: ${file}`);
    failures++;
  }
}

for (const f of map.common ?? []) check(f);
for (const [name, cfg] of Object.entries(map.scopes ?? {})) {
  for (const f of cfg.docs ?? []) check(f);
  for (const pattern of [...(cfg.paths ?? []), ...(cfg.tests ?? [])]) {
    try {
      const out = execSync(`git ls-files "${pattern}"`, { cwd: ROOT, encoding: "utf8" }).trim();
      if (!out) { console.error(`NO MATCH: ${name} -> ${pattern}`); failures++; }
    } catch {
      console.error(`GLOB FAILED: ${pattern}`);
      failures++;
    }
  }
}
console.log(failures ? `${failures} problem(s) found` : "context-map OK");
process.exit(failures ? 1 : 0);
