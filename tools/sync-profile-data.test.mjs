// Checks that tools/sync-profile-data.mjs never leaves half-written files:
// every failure must change nothing, and a good answer must update the page.
// usage: node tools/sync-profile-data.test.mjs   (no network; GitHub is mocked)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = new URL("..", import.meta.url);
const FILES = ["index.html", "README.md", "data/profile.json", "data/contributions.json", "tools/sync-profile-data.mjs"];
const WATCHED = ["index.html", "README.md", "data/contributions.json"];

// A GitHub answer built from the stored days, plus one new day.
const MOCK = `
import fs from "node:fs";
const stored = JSON.parse(fs.readFileSync("data/contributions.json", "utf8"));
const names = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
let days = stored.days.slice(1).map(([date, c, l]) => ({ date, contributionCount: c, contributionLevel: names[l] }));
days.push({ date: "2099-01-01", contributionCount: 3, contributionLevel: "FIRST_QUARTILE" });
const json = (status, body) => ({ ok: status < 300, status, json: async () => body });
const calendar = (d) => json(200, { data: { user: { contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: d }] } } } } });
const answers = {
  ok: () => calendar(days),
  unauthorised: () => json(401, { message: "Bad credentials" }),
  graphqlError: () => json(200, { errors: [{ message: "rate limited" }] }),
  noUser: () => json(200, { data: { user: null } }),
  offline: () => { throw new TypeError("fetch failed"); },
  notJson: () => ({ ok: false, status: 502, json: async () => JSON.parse("<html>") }),
  tooFew: () => calendar(days.slice(0, 20)),
  badDay: () => calendar(days.map((d, i) => (i === 5 ? { ...d, contributionCount: -1 } : d))),
};
globalThis.fetch = async () => answers[process.env.SCENARIO]();
`;

function run(scenario, change = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sync-test-"));
  for (const f of FILES) {
    fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true });
    fs.copyFileSync(new URL(f, root), path.join(dir, f));
  }
  fs.writeFileSync(path.join(dir, "mock.mjs"), MOCK);
  change(dir);
  const before = Object.fromEntries(WATCHED.map((f) => [f, fs.readFileSync(path.join(dir, f), "utf8")]));
  const res = spawnSync(process.execPath, ["--import", "./mock.mjs", "tools/sync-profile-data.mjs"], {
    cwd: dir, encoding: "utf8", env: { ...process.env, GITHUB_TOKEN: "test", SCENARIO: scenario },
  });
  const changed = WATCHED.filter((f) => fs.readFileSync(path.join(dir, f), "utf8") !== before[f]);
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  fs.rmSync(dir, { recursive: true, force: true });
  return { code: res.status, out: res.stdout + res.stderr, changed, html };
}

const editProfile = (edit) => (dir) => {
  const file = path.join(dir, "data/profile.json");
  const profile = JSON.parse(fs.readFileSync(file, "utf8"));
  edit(profile);
  fs.writeFileSync(file, JSON.stringify(profile));
};

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
  if (!ok) failed += 1;
};

for (const scenario of ["unauthorised", "graphqlError", "noUser", "offline", "notJson", "tooFew", "badDay"]) {
  const r = run(scenario);
  check(`GitHub ${scenario}: fails and changes nothing`, r.code !== 0 && r.changed.length === 0, `exit ${r.code}, changed ${r.changed}`);
}
for (const [name, edit] of [
  ["LeetCode count not a number", (p) => { p.leetcode.solved = "abc"; }],
  ["HackerRank date not YYYY-MM-DD", (p) => { p.hackerrank.checked = "6/12/2026"; }],
]) {
  const r = run("ok", editProfile(edit));
  check(`${name}: fails and changes nothing`, r.code !== 0 && r.changed.length === 0, `exit ${r.code}, changed ${r.changed}`);
}
{
  const r = run("ok", (dir) => {
    const file = path.join(dir, "index.html");
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace('data-sync="github-updated"', ""));
  });
  check("page marker missing: fails and changes nothing", r.code !== 0 && r.changed.length === 0, `exit ${r.code}, changed ${r.changed}`);
}
{
  const r = run("ok", editProfile((p) => { p.leetcode.solved = 800; p.leetcode.checked = "2020-01-01"; }));
  check("good answer: data and page updated", r.code === 0 && r.changed.includes("data/contributions.json") && r.changed.includes("index.html"), r.out);
  check("good answer: new count and date on the page", r.html.includes('data-sync="leetcode-solved">800<') && r.html.includes('datetime="2020-01-01"'));
  check("old check date: warning shown", /::warning::leetcode was last checked on 2020-01-01/.test(r.out), r.out);
}
process.exitCode = failed ? 1 : 0;
