// Refreshes the profile figures shown on the site.
//
// GitHub: the contribution calendar for the last year, written to
// data/contributions.json. With GITHUB_TOKEN set (as in the scheduled
// workflow) it uses GitHub's official GraphQL API; without it, the public
// calendar on the profile page, for a quick local refresh.
//
// LeetCode and HackerRank have no public profile API and their terms and
// robots.txt rule out scraping, so their figures are entered by hand in
// data/profile.json, with the date they were checked, which the page shows.
// LinkedIn's profile API is only for approved partners; the page only links to it.
//
// The figures are then written into the HTML (elements marked data-sync or
// data-stat), so the page shows current figures before any script runs.
//
// usage: node tools/sync-profile-data.mjs            fetch GitHub, then write
//        node tools/sync-profile-data.mjs --no-fetch  only write (after a LeetCode edit)
import fs from "node:fs";

const file = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => fs.readFileSync(file(path), "utf8");
const profile = JSON.parse(read("data/profile.json"));
const user = profile.github.user;

const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

async function fromApi(token) {
  const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
    weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio-data-sync" },
    body: JSON.stringify({ query, variables: { login: user } }),
    signal: AbortSignal.timeout(30_000),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(body.errors ?? body.message)}`);
  if (!body.data?.user) throw new Error(`GitHub API: no user ${user}`);
  return body.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 }));
}

async function fromProfilePage() {
  const res = await fetch(`https://github.com/users/${user}/contributions`, {
    headers: { "User-Agent": "portfolio-data-sync" },
    signal: AbortSignal.timeout(30_000),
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
  return [...days.values()];
}

// The repository list the page falls back to when GitHub's API cannot be
// reached from the browser (data/repos.json). Only the fields a card shows.
// Not essential: if it fails, the last saved list stays.
async function fetchRepos(token) {
  try {
    const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-data-sync", ...(token && { Authorization: `bearer ${token}` }) },
      signal: AbortSignal.timeout(30_000),
    });
    const list = await res.json();
    if (!res.ok || !Array.isArray(list) || !list.length) throw new Error(`GitHub answered ${res.status}`);
    return list.filter((repo) => !repo.private).map(({ name, description, language, stargazers_count, html_url, updated_at, fork }) =>
      ({ name, description, language, stargazers_count, html_url, updated_at, fork }));
  } catch (error) {
    console.log(`::warning::repository list not refreshed: ${error.message}`);
    return null;
  }
}

// Nothing is written until every step has succeeded (see the end), so a
// failed fetch or a bad figure leaves the data and the page as they were.
let fetched = null;
let repos = null;
if (!process.argv.includes("--no-fetch")) {
  const token = process.env.GITHUB_TOKEN;
  const list = (token ? await fromApi(token) : await fromProfilePage()).sort((a, b) => a.date.localeCompare(b.date));
  if (list.length < 300) throw new Error(`only ${list.length} days found; refusing to overwrite the data`);
  const bad = list.find((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !Number.isInteger(d.count) || d.count < 0 || !(d.level >= 0 && d.level <= 4));
  if (bad) throw new Error(`unexpected day in GitHub's answer: ${JSON.stringify(bad)}`);
  fetched = { user, snapshot: new Date().toISOString().slice(0, 10), days: list.map((d) => [d.date, d.count, d.level]) };
  repos = await fetchRepos(token);
}

// The same totals heatmap.js draws for its default range (the last 365 days).
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
const short = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const number = (n) => new Intl.NumberFormat("en-US").format(n);

const data = fetched ?? JSON.parse(read("data/contributions.json"));
const shown = data.days.slice(-365).map(([date, count]) => ({ date, count }));
let streak = 0;
let run = 0;
for (const day of shown) {
  run = day.count > 0 ? run + 1 : 0;
  streak = Math.max(streak, run);
}
const busiest = shown.reduce((best, day) => (day.count > best.count ? day : best), shown[0]);
const total = shown.reduce((sum, day) => sum + day.count, 0);
// Figures checked by hand: a whole number and the ISO date it was checked.
function checked(name, field) {
  const entry = profile[name];
  const value = Number(entry[field]);
  if (!Number.isInteger(value) || value < 0) throw new Error(`data/profile.json: ${name}.${field} must be a whole number`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.checked)) throw new Error(`data/profile.json: ${name}.checked must be YYYY-MM-DD`);
  const age = (Date.now() - Date.parse(`${entry.checked}T00:00:00Z`)) / 864e5;
  // Shown as a warning on the workflow run (and here) when a hand-checked figure gets old.
  if (age > 30) console.log(`::warning::${name} was last checked on ${entry.checked}; check ${entry.source} and update data/profile.json`);
  return value;
}
const solved = checked("leetcode", "solved");
const silver = checked("hackerrank", "silver");
const bronze = checked("hackerrank", "bronze");

// Replaces the text of every element carrying `marker`, and its data-count
// or datetime if it has one.
function setText(html, marker, text, count, datetime) {
  const pattern = new RegExp(`(<(\\w+)\\b[^>]*\\b${marker}[^>]*>)[^<]*(</\\2>)`, "g");
  let hits = 0;
  const out = html.replace(pattern, (_, open, tag, close) => {
    hits += 1;
    let opening = count === undefined ? open : open.replace(/data-count="[^"]*"/, `data-count="${count}"`);
    if (datetime) opening = opening.replace(/datetime="[^"]*"/, `datetime="${datetime}"`);
    return `${opening}${text}${close}`;
  });
  if (!hits) throw new Error(`index.html: nothing marked ${marker}`);
  return out;
}

let html = read("index.html");
html = setText(html, 'data-sync="github-total"', number(total), total);
html = setText(html, 'data-sync="leetcode-solved"', number(solved), solved);
html = setText(html, 'data-stat="span"', `${short(shown[0].date)} – ${short(shown.at(-1).date)}`);
html = setText(html, 'data-stat="active"', number(shown.filter((day) => day.count > 0).length));
html = setText(html, 'data-stat="of"', `of ${number(shown.length)} days`);
html = setText(html, 'data-stat="streak"', number(streak));
html = setText(html, 'data-stat="busiest"', number(busiest.count));
html = setText(html, 'data-stat="busiest-date"', short(busiest.date));
html = setText(html, "data-heatmap-snapshot", short(data.snapshot));
html = setText(html, 'data-sync="github-updated"', short(data.snapshot), undefined, data.snapshot);
html = setText(html, 'data-sync="leetcode-checked"', short(profile.leetcode.checked), undefined, profile.leetcode.checked);
html = setText(html, 'data-sync="hackerrank-medals"', number(silver + bronze));
html = setText(html, 'data-sync="hackerrank-silver"', number(silver));
html = setText(html, 'data-sync="hackerrank-bronze"', number(bronze));
html = setText(html, 'data-sync="hackerrank-checked"', short(profile.hackerrank.checked), undefined, profile.hackerrank.checked);
html = html.replace(/(data-note="[^"]*?)[\d,]+( LeetCode problems)/, `$1${number(solved)}$2`);

const readme = read("README.md").replace(
  /\([\d,]+ LeetCode problems solved by [^)]*\)/,
  `(${number(solved)} LeetCode problems solved by ${new Date(`${profile.leetcode.checked}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })})`,
);
if (fetched) fs.writeFileSync(file("data/contributions.json"), JSON.stringify(fetched) + "\n");
if (repos) fs.writeFileSync(file("data/repos.json"), JSON.stringify({ saved: fetched.snapshot, repos }) + "\n");
fs.writeFileSync(file("index.html"), html);
fs.writeFileSync(file("README.md"), readme);

console.log(`GitHub: ${number(total)} contributions, ${shown[0].date} to ${shown.at(-1).date}; LeetCode: ${number(solved)} (checked ${profile.leetcode.checked}); HackerRank: ${silver} silver, ${bronze} bronze (checked ${profile.hackerrank.checked})`);
