#!/usr/bin/env node
// Build task-scoped context for an AI coding agent.
// Usage: node tools/context-engine/build-context.mjs --scope risk-engine --task "..." --budget 12000
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";
import YAML from "yaml";

const ROOT = resolve(new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const scope = arg("scope", "passport");
const task = arg("task", "");
const budget = parseInt(arg("budget", "12000"), 10);

const mapPath = join(ROOT, "docs/context/context-map.yml");
const map = existsSync(mapPath) ? YAML.parse(readFileSync(mapPath, "utf8")) : { scopes: {} };
const scopeCfg = map.scopes?.[scope] ?? {};
const common = map.common ?? [];

function expand(pattern) {
  try {
    const out = execSync(`git ls-files "${pattern}"`, { cwd: ROOT, encoding: "utf8" });
    return out.split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

const selected = [];
const omitted = [];
let used = 0;

function addFile(relPath, priority) {
  const abs = join(ROOT, relPath);
  if (!existsSync(abs)) { omitted.push({ path: relPath, reason: "missing" }); return; }
  const content = readFileSync(abs, "utf8");
  const tokens = estimateTokens(content);
  if (used + tokens > budget) { omitted.push({ path: relPath, reason: "budget" }); return; }
  used += tokens;
  selected.push({ path: relPath, priority, tokens, content });
}

// P0: common + docs
for (const f of common) addFile(f, "P0");
for (const f of scopeCfg.docs ?? []) addFile(f, "P1");

// P2: source paths
for (const pattern of scopeCfg.paths ?? []) {
  for (const f of expand(pattern)) addFile(f, "P2");
}

// P4: tests
for (const pattern of scopeCfg.tests ?? []) {
  for (const f of expand(pattern)) addFile(f, "P4");
}

// Git changes as P3
try {
  const changed = execSync("git status --porcelain", { cwd: ROOT, encoding: "utf8" })
    .split("\n").map((l) => l.slice(3).trim()).filter(Boolean);
  for (const f of changed) if (existsSync(join(ROOT, f))) addFile(f, "P3");
} catch { /* not a git repo */ }

const manifest = {
  task,
  scope,
  budget,
  tokensUsed: used,
  generatedAt: new Date().toISOString(),
  selectedFiles: selected.map((s) => s.path),
  omittedFiles: omitted,
};

let md = `# Active Task Context\n\n- Task: ${task || "(none)"}\n- Scope: ${scope}\n- Budget: ${budget} tokens (used ~${used})\n- Generated: ${manifest.generatedAt}\n\n`;
for (const s of selected) {
  md += `\n---\n\n## ${s.path} (${s.priority}, ~${s.tokens} tokens)\n\n\`\`\`\n${s.content}\n\`\`\`\n`;
}

const outDir = join(ROOT, ".ai/context");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "active-task.md"), md);
writeFileSync(join(outDir, "context-manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Context written to .ai/context/ — ${selected.length} files, ~${used} tokens, ${omitted.length} omitted`);
