// The Content Security Policy in index.html names each inline script by its
// SHA-256 hash. A changed script without a new hash is blocked by the
// browser, so run this after every edit of an inline script.
//
// usage: node tools/check-csp.mjs           check only (exit code 1 on a problem)
//        node tools/check-csp.mjs --write   put the right hashes in the policy
import fs from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const write = process.argv.includes("--write");
const POLICY = /(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(">)/;
const problems = [];

for (const name of ["index.html", "404.html"]) {
  const file = fileURLToPath(new URL(`../${name}`, import.meta.url));
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  const policy = POLICY.exec(html)?.[2];
  if (!policy) {
    problems.push(`${name}: no Content Security Policy`);
    continue;
  }

  // Browsers read every line ending as \n before they hash.
  const scripts = [...html.replaceAll("\r\n", "\n").matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const wanted = scripts.map(([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`);
  const found = policy.match(/'sha256-[^']+'/g) ?? [];

  if (write) {
    const next = policy.replace(/(script-src 'self')(?: 'sha256-[^']+')*/, (_, start) => [start, ...wanted].join(" "));
    if (next !== policy) fs.writeFileSync(file, html.replace(POLICY, (_, open, __, close) => open + next + close));
  } else if (wanted.join() !== found.join()) {
    problems.push(`${name}: an inline script changed. Run: node tools/check-csp.mjs --write`);
  }
  if (/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<script>[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, ""))) {
    problems.push(`${name}: inline event handlers (onclick=…) are blocked by the policy`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(write ? "Policy up to date." : "Policy matches the inline scripts.");
