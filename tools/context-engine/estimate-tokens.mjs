#!/usr/bin/env node
// Conservative token estimate (~4 chars/token) for context budgeting.
// Usage: node tools/context-engine/estimate-tokens.mjs <file> [file...]
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
let total = 0;
for (const f of process.argv.slice(2)) {
  try {
    const n = Math.ceil(readFileSync(resolve(ROOT, f), "utf8").length / 4);
    total += n;
    console.log(`${n}\t${f}`);
  } catch {
    console.log(`ERR\t${f}`);
  }
}
console.log(`TOTAL\t${total}`);
