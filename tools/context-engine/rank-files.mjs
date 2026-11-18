#!/usr/bin/env node
// Rank files by relevance keywords for a task (simple keyword scorer).
// Usage: node tools/context-engine/rank-files.mjs "detect jira deadline conflicts"
import { execSync } from "node:child_process";
import { resolve } from "node:path";

const ROOT = resolve(new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const task = process.argv.slice(2).join(" ").toLowerCase();
const words = new Set(task.split(/[^a-z]+/).filter((w) => w.length > 3));

let files = [];
try {
  files = execSync('git ls-files "forge-app/src/**/*.ts"', { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
} catch {
  files = [];
}

const scored = files.map((f) => {
  const hay = f.toLowerCase();
  let score = 0;
  for (const w of words) if (hay.includes(w)) score++;
  return { f, score };
}).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);

for (const { f, score } of scored.slice(0, 20)) console.log(`${score}\t${f}`);
