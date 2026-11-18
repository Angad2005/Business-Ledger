#!/usr/bin/env node
// Build a project map of the repository (file tree + module summary).
// Usage: node tools/context-engine/build-project-map.mjs
import { writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const OUT = join(ROOT, ".ai/context/project-map.md");

function tree(dir, prefix = "") {
  let out = "";
  for (const name of readdirSync(dir).sort()) {
    if (["node_modules", ".git", "dist", "build", ".forge"].includes(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      out += `${prefix}${name}/\n`;
      out += tree(p, prefix + "  ");
    } else {
      out += `${prefix}${name}\n`;
    }
  }
  return out;
}

const structure = tree(ROOT);
const md = `# PromiseLedger Project Map\n\nGenerated: ${new Date().toISOString()}\n\n\`\`\`\n${structure}\`\`\`\n`;
mkdirSync(join(ROOT, ".ai/context"), { recursive: true });
writeFileSync(OUT, md);
console.log(`Wrote ${OUT}`);
