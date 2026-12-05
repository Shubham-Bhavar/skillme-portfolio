// Refreshes data/contributions.json from the public GitHub contribution
// calendar (the same squares GitHub shows on the profile page).
// usage: node tools/update-contributions.mjs [username]
import fs from "node:fs";

const user = process.argv[2] || "Shubham-Bhavar";
const res = await fetch(`https://github.com/users/${user}/contributions`, {
  headers: { "User-Agent": "Mozilla/5.0 (portfolio contribution snapshot)" },
});
if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
const html = await res.text();

const days = new Map();
for (const m of html.matchAll(/data-date="([\d-]+)" id="(contribution-day-component-[\d-]+)" data-level="(\d)"/g)) {
  days.set(m[2], { date: m[1], level: Number(m[3]), count: 0 });
}
for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
  const day = days.get(m[1]);
  const n = /^(\d+) contribution/.exec(m[2]);
  if (day) day.count = n ? Number(n[1]) : 0;
}
const list = [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
if (list.length < 300) throw new Error(`only ${list.length} days found; GitHub's page may have changed`);

const out = {
  user,
  snapshot: new Date().toISOString().slice(0, 10),
  days: list.map((d) => [d.date, d.count, d.level]),
};
fs.writeFileSync(new URL("../data/contributions.json", import.meta.url), JSON.stringify(out) + "\n");
const total = list.reduce((s, d) => s + d.count, 0);
console.log(`${list.length} days, ${total} contributions, ${list[0].date} to ${list.at(-1).date}`);
