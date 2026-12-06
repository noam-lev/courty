// Lint for CLAUDE.md rules 3 and 4: no hardcoded UI text, no left/right styling.
// Scans app code (not i18n JSON, not tests).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const roots = ["app", "src"];
const problems = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if ([".ts", ".tsx"].includes(extname(p)) && !p.endsWith(".test.ts")) check(p);
  }
}

function check(file) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    const at = `${file}:${i + 1}`;
    if (/[֐-׿]/.test(code)) problems.push(`${at}: Hebrew literal in code (use frontend/i18n)`);
    if (/\b(left|right|marginLeft|marginRight|paddingLeft|paddingRight|borderLeft\w*|borderRight\w*)\s*:/.test(code))
      problems.push(`${at}: use start/end (logical values), not left/right`);
    // JSX text node: >Some words<  (letters only, not an expression)
    if (/>\s*[A-Za-z][A-Za-z ,.'!?]{2,}\s*<\//.test(code)) problems.push(`${at}: hardcoded text in JSX (use t())`);
  });
}

for (const r of roots) walk(r);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("check-rules: ok");
