# Shubham Bhavar — Portfolio

A single-page personal portfolio built with **HTML5, CSS3 and plain JavaScript**, with no frameworks, no libraries and no build step. The Inria Serif and IBM Plex Mono fonts are served from the site itself (`fonts/`, SIL Open Font License), so nothing is loaded from another server.

It is my project for the SkillMe web development internship:

- **Week 1:** "Your First Portfolio Page with HTML & CSS"
- **Week 2:** "Responsive Layout & Project Cards with JavaScript"
- **Week 3:** "Live GitHub Repos & Dark Mode"

![The portfolio's hero on a desktop screen](docs/screenshots/portfolio-desktop.webp)

## Sections

Home · Numbers · About · Activity (GitHub heatmap) · Projects · My GitHub repos (live) · Skills · Achievements & coding profiles · Experience & education · Contact

Every link in the navigation jumps to its section, with smooth scrolling. A Download CV button in the hero and in Contact downloads my one-page CV as a PDF. Achievements are split into hackathon rankings, a scholarship, coding profiles (with my HackerRank skill badges: Java, 5 stars, gold; SQL, 3 stars, silver) and certificates, including the HackerRank Java (Basic) skill certificate with a link to verify it.

**Live site:** https://shubham-bhavar.github.io/skillme-portfolio/

## Week 3: live GitHub repos and dark mode

Week 3 connects the page to real data and adds a second theme. Both are in [`script.js`](script.js) (sections 5 and 6), in plain JavaScript.

| My GitHub repos, Dark Calm Teal | My GitHub repos, Light |
| --- | --- |
| ![The My GitHub repos section in the dark theme: a language dropdown, "Showing all 19 repositories" and the first repository cards](docs/screenshots/portfolio-repos-dark.webp) | ![The same section in the light theme](docs/screenshots/portfolio-repos-light.webp) |

### Features

- **My GitHub repos:** a section between Projects and Skills that loads my public repositories from the GitHub REST API each time the page opens. It shows all of my public repositories (19 today, forks and the profile README left out), with a language dropdown to narrow them.
- **Repository cards:** name, description (or "No description yet"), main language (or "Not set"), star count, last update and a link to the repository. The whole card is the link.
- **Sorting:** most starred first, then the most recently updated. My profile README repository and forks are left out.
- **States:**
  - "Loading..." until the data arrives, then removed;
  - a readable error message with a "Try again" button and a link to my GitHub if the request fails;
  - its own message when GitHub's hourly limit is reached;
  - a message when there are no public repositories.
- **Language filter (stretch goal):** a dropdown built from the unique `language` values, with a count for each ("Java (6)").
- **Dark mode toggle:** Dark Calm Teal is the default. The round button at the end of the header switches to a light theme and back, and the choice is saved in `localStorage`, so it survives a refresh.
- **No flash:** a returning visitor who chose Light never sees the dark page first.

### How the repos are loaded

```js
async function loadRepos() {
  setRepoStatus(`<p class="repos__loading">Loading...</p>`);
  try {
    const response = await fetch(REPOS_URL, { signal: controller.signal }); // 10 s timeout
    if (!response.ok) throw new RepoError(/* "rate" or "http" */);
    const data = await response.json();
    allRepos = data
      .filter((repo) => !repo.fork && repo.name.toLowerCase() !== GITHUB_USER.toLowerCase())
      .sort((a, b) =>
        b.stargazers_count - a.stargazers_count ||
        String(b.updated_at).localeCompare(String(a.updated_at)));
    setRepoStatus("");                       // the loading message is removed
    renderLanguageFilter();
    renderRepos();
  } catch (error) {
    showRepoError(error);                   // message + Try again + link to GitHub
  }
}
```

`REPOS_URL` is `https://api.github.com/users/Shubham-Bhavar/repos?per_page=100&sort=updated`. Every value from the API goes through `escapeHTML()` before it reaches the page, and links through `safeUrl()`, so a repository name or description can never add markup. GitHub allows about 60 requests an hour per visitor without a token; the page makes one request per visit.

**To see the error state,** change `REPOS_URL` in `script.js` to a wrong address (for example `.../users/Shubham-Bhavar/repoz`) and reload: the section shows the message and the Try again button.

### How the theme works

- The colours are CSS variables. The light theme's values sit on `:root`; the Dark Calm Teal values sit on **`body.dark`** and override them.
- The HTML ships with `<body class="dark">`, so a first visit, or a visit with JavaScript off, is dark.
- A three-line script straight after `<body>` reads `localStorage.getItem("theme")` and removes `dark` when it says `"light"`. It runs before the first paint, so the page never flashes.
- The toggle switches the class with `classList.toggle("dark")`, saves `"dark"` or `"light"`, keeps `aria-pressed` in step and updates the browser's `theme-color`.
- If storage is blocked, the toggle still works for the visit, and the page stays dark next time.

Both themes meet WCAG AA: the lowest text contrast measured is 5.00 : 1 in dark and 4.60 : 1 in light (details in [`docs/AUDIT.md`](docs/AUDIT.md)).

### JavaScript concepts used

`fetch`, `async` / `await`, `response.ok`, `response.json()`, `try` / `catch` / `finally`, `AbortController`, a custom `Error` class, `Array.prototype.sort`, `filter`, `map`, `Map` for counting languages, `Intl.DateTimeFormat`, `localStorage.getItem` / `setItem`, `classList.toggle`, the `storage` event, and template literals.

### Tested

- **Interaction tests:** 41 checks, all passed. They cover:
  - the default theme and the toggle;
  - the theme surviving a refresh, with no flash;
  - Enter and Space on the toggle, and blocked storage;
  - "Loading...", and four kinds of failure;
  - Try again, the empty state and the language filter;
  - every repository shown, the language filter, escaping, keyboard focus, and the toggle beside the open phone menu.
- **Week 2 suite:** still passes at 375px, 390px, 768px, 1024px and 1440px, with and without reduced motion.
- **Dark theme:** pixel-compared with the page before Week 3; nothing changed outside the header.

The GitHub API was answered from a saved copy of its real reply during most tests, so the runs didn't use up the hourly limit, and it was also tested against the live API.

## Week 2: responsive layout and JavaScript

Week 2 made the page responsive and moved the project cards out of the HTML into JavaScript data, with category filters. All of it is in [`script.js`](script.js), loaded with `defer`, in plain JavaScript.

### Features

- **Hamburger menu** on phones and tablets; the full navigation on desktop.
- **Project cards built from an array:** no project card is written in the HTML.
- **Category filters:** All, Java / Spring Boot, JavaScript / Frontend and Python / AI, with the active filter highlighted and a message when nothing matches.
- **Live demo and GitHub buttons** on each card, shown only where the project really has a public demo or public code.
- **Mobile first:** cards stack on phones and become a two-column layout on desktop; no horizontal scrolling at 375px; every link and button is at least 44px tall on phones.
- **Active navigation and smooth scrolling:** the link of the section on screen is marked as current.
- **Accessible:** keyboard support for the menu and filters, `aria-expanded` and `aria-pressed`, filter results announced to screen readers, visible focus.

### How the projects are rendered

Each project is one object in the `projects` array:

```js
{
  title: "GiftGenius",
  description: "A full-stack gift discovery website…",
  tags: ["Java", "Spring Boot", "MySQL", "React" /* … */],
  category: "Java",                                   // "Java", "JavaScript" or "Python"
  link: "https://giftgenius-sigma.vercel.app/",       // live demo; left out if there is none
  github: "https://github.com/Shubham-Bhavar/GiftGenius-AI-Powered-Gift-Website-for-All-", // left out if the code is private
}
```

`renderProjects(list)` empties `#project-list` and builds one `<article class="project-card">` per object with template literals (`list.map(...).join("")`). Every value is escaped before it goes into the page, and only `https:` links, in-page anchors and local files are allowed, so a mistake in the data can't break the page or inject code. **To add a project, add an object to the array:** a new card appears, and the filter counts update.

### How the mobile menu works

Below 72rem the navigation hides behind a Menu button (`.nav-toggle`), which only shows on phones and tablets. The script finds the button and the nav with `querySelector()` and listens for clicks with `addEventListener()`. A click toggles the `open` class on the nav with `classList.toggle()` and keeps `aria-expanded` in step; the button has a visible "Menu" label and `aria-controls="site-nav"`, and the nav is labelled "Main". The menu closes when a link is chosen, on Escape (focus goes back to the button), on a tap outside the header and when the screen grows to desktop size. If the button or the nav is missing, the script skips the menu instead of failing.

### How the filters work

The filter buttons are built from a `filters` list (label and category). One delegated click listener handles every filter button (and the "Show all projects" button), so re-rendering never adds duplicate listeners. A click calls `projects.filter((project) => project.category === filter.category)` (or keeps every project for All) and passes the result to `renderProjects()`. The chosen button gets the `is-active` class (`classList.add` / `classList.remove`) and `aria-pressed="true"`, and turns teal. A status line reads "Showing 3 of 7 projects: Python / AI". If a category has no projects, the list shows "No projects match this filter yet." with a button to show all projects again.

### JavaScript concepts used

`querySelector`, `querySelectorAll`, `addEventListener`, `classList.toggle`, `classList.add` / `remove`, arrays of objects, `filter`, `map`, `forEach` and template literals.

### Tested

At 375px, 390px, 768px, 1024px and 1440px, with and without reduced motion: no horizontal scrolling, the hamburger shows only below desktop width, the menu opens and closes, every filter shows the right projects, a new object in the array adds a card, and the console shows no errors. The measured results and how they were taken, Lighthouse included, are in [`docs/AUDIT.md`](docs/AUDIT.md).

## Technologies

HTML5, CSS3 (custom properties, Flexbox, Grid, media queries) and plain JavaScript (ES2020), with the Fetch API, the GitHub REST API and `localStorage`. No framework, library or build step. GitHub Pages hosts the site, and a GitHub Actions workflow refreshes the GitHub activity data.

## Design and motion

The full design system (colour roles, type, layout, components and motion rules) is in [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md). The layout and motion were inspired by Sushmita Dasari's portfolio; the code is written for this site, in its own colours and with its own content.

- **An isometric developer studio:** the whole page is one room seen from one fixed angle.
  - The hero is a desk built from CSS 3D boxes, with no images and no library: a walnut desk lit by a lamp, a monitor showing real code from this site (`loadRepos()`) in an editor, a keyboard and mouse, a laptop showing a commit grid, books, a mug, a notebook and a terminal window in front.
  - The terminal types real commands once (`whoami`, `ls projects/`, `grep solved data/profile.json`, whose count is the synced LeetCode figure), then rests.
  - The desk turns up to 4° towards the mouse.
  - Only the desk is 3D. Everything people read sits on flat cards with one hairline border and one soft shadow; text is never on a tilted plane.
  - The signature square is now a small teal **cube**: on the role line, "Real data", every section number, the current navigation link and the timeline milestones.
- **The room:** the desk stands in the corner of a small isometric studio built from the same CSS 3D planes: a wood floor and rug, two walls with a night window (a day sky in the light theme), a framed silver medal, a shelf of books and a framed commit grid, and a plant in the corner.
- **Boot screen, once per visit (about 1.6 s):** a teal cube assembles, `./run shubham-bhavar` types, my name and role rise, a row of commit squares fills to 100%, then the screen switches off into a teal line and the studio is behind it. A key or a tap ends it; reduced motion skips it.
- **Results band:** a slow, looping row of my results along the bottom of the hero, with a scroll cue beside it. It pauses under the pointer, on focus and off screen, and stays still with reduced motion.
- **Studio entrance, once per visit:** after the boot screen, the text appears while the floor appears, the legs rise, the desk settles, the monitor stands up and the laptop opens (about 2.6 s). Skip intro, Escape or scrolling ends it at once; later pages of the visit skip it.
- **Portrait on the studio wall:** my photo in an arched frame, in About, beside the introduction. It tilts slightly under the mouse.
- **About, pinned:** the four principles are notes taped to the wall at slightly different angles and heights; my education is a student ID card on a lanyard (photo, aggregate, graduation year, SSC result); interests are weighted, the main ones larger.
- **Core stack first:** Java, Spring Boot, MySQL, React and Python as five large keys, each with where it is proven, above the full skill panels.
- **Screenshot viewer:** every screenshot of a project in one viewer: the large picture, a row of thumbnails (arrow keys move between them) and previous and next buttons. The picture opens full size in a dialog, with the arrow keys and Escape.
- **On scroll:** sections rise in, numbers count up once, project screenshots wipe open, the experience line draws itself and the footer signature writes itself. The header hides while you scroll down and returns on the way up.
- **Dark Calm Teal:** a near-black charcoal page (`#080B10`) with darker cards and quiet borders, and one teal accent (`#35C9AC`) kept for buttons, links, active states and small highlights. The background is still: no grids, no coloured glows and no light that follows the mouse. Section headlines are in one colour.
- **Light theme:** the same page on off-white (`#F6F8FA`) with white cards and a deeper teal (`#0A7563`) that reads as text on light surfaces. Layout, type and motion are the same in both themes.
- **Cursor and hover:**
  - a teal cursor with a trailing ring, with different states for links, buttons, project pictures and text, and a faint ripple on click
  - project pictures tilt very slightly towards the mouse and gain a thin teal outline
  - buttons lean a few pixels towards the mouse
  - underlines that draw in
- **Small touches:** skills that tell you which project used them, and every coding profile (GitHub, LeetCode, HackerRank, LinkedIn) one click from the hero and the contact section.
- **Commit log:** my real GitHub contributions for the last year as a heatmap ([`heatmap.js`](heatmap.js), data in `data/contributions.json`), with the arrow keys to move between days.
- **Reduced motion and performance:** with reduced motion switched on nothing moves on its own and everything is shown at once: no entrance, the terminal fully typed, the drawings on their final frame. On touch screens and with reduced motion there is no custom cursor, tilt or magnetic pull. On phones the terminal sits below the desk. Nothing loops: the terminal types once and each project drawing plays once when it comes into view. All pointer effects share one listener and one animation loop that stops when nothing moves. No animation library is loaded; all motion is CSS, started by [`motion.js`](motion.js).

## What it uses

- **Semantic HTML:** `header`, `nav`, `main`, `section`, `article`, `figure`, `address` and `footer`.
- **CSS variables:** fonts, spacing, radius and transitions are defined once in `:root`. Colours are defined twice, the light values on `:root` and the dark values on `body.dark`, and everything else reads them, so one class switches the theme.
- **Flexbox:** the navigation bar, the filter buttons, buttons and tag lists.
- **Hover states:** skills, contact cards and links rise or shift slightly with `transform` and a `transition`.
- **CSS Grid:** the hero, the project rows, the heatmap, the skill panels, the award cards and the ID card.
- **Responsive layout:** mobile first, with media queries at 40rem, 48rem, 64rem and 72rem.
- **Modern CSS:** 3D transforms with `preserve-3d` for the desk, `clip-path` wipes, cubes and the circular menu, scroll-driven animation for the progress bar and the desk, and `mix-blend-mode` for the portrait.
- **Accessibility:**
  - a skip link
  - visible keyboard focus
  - meaningful `alt` text on every image
  - support for the reduced-motion setting
  - text contrast that meets WCAG AA

## Project structure

```
skillme-portfolio/
├── index.html
├── style.css                # tokens, layout, components, all animations
├── script.js                # menu, projects array, renderProjects(), filters (Week 2);
│                            # theme toggle, loadRepos() (Week 3)
├── motion.js                # opening, reveals, count-ups, header, pointer effects
├── heatmap.js               # the GitHub contribution heatmap (loaded when near)
├── data/
│   ├── contributions.json   # snapshot of my public GitHub calendar
│   └── profile.json         # LeetCode and HackerRank figures, checked by hand
├── tools/
│   ├── sync-profile-data.mjs   # refreshes the data and the figures in index.html
│   └── sync-profile-data.test.mjs   # failure tests: node tools/sync-profile-data.test.mjs
├── .github/workflows/
│   └── refresh-data.yml     # runs the tool every day with GitHub's API
├── README.md
├── docs/
│   ├── DESIGN-SYSTEM.md     # tokens, components, motion rules
│   ├── AUDIT.md             # test results: Lighthouse, keyboard, filters
│   └── screenshots/         # screenshots used in this README
├── fonts/                   # Inria Serif and IBM Plex Mono (woff2, SIL OFL)
├── files/
│   └── Shubham-Bhavar-Resume.pdf   # the CV behind the Download CV buttons
└── images/
    ├── logo-sb.webp         # SB monogram in the header
    ├── favicon-48.png       # browser tab icon
    ├── apple-touch-icon.png # home-screen icon
    ├── profile.webp         # the portrait in the hero (profile.jpg is the original)
    ├── certifications/      # hackathon and skill certificates
    └── projects/
        ├── giftgenius/      # GiftGenius screenshots
        └── geni-ai/         # GENI AI screenshots
```

## Screenshots

| Projects | Phones |
| --- | --- |
| ![The Projects section on desktop with the JavaScript / Frontend filter active, showing 2 of 7 projects, with Live demo and GitHub buttons](docs/screenshots/portfolio-projects.webp) | ![Three phone screens: the hero, the open hamburger menu and the projects filtered to Python / AI](docs/screenshots/portfolio-mobile.webp) |

| Light theme | Light theme on phones |
| --- | --- |
| ![The hero in the light theme on a desktop screen](docs/screenshots/portfolio-light.webp) | ![Three phone screens in the light theme: the hero, the My GitHub repos section and the open menu](docs/screenshots/portfolio-mobile-light.webp) |

## Run it

No build step is needed. Open `index.html` in any modern browser, or serve the folder (for example `python -m http.server`), or visit the live site: https://shubham-bhavar.github.io/skillme-portfolio/

## Profile data

The GitHub figures (the heatmap and its totals) refresh every day: the `Refresh profile data` workflow reads the contribution calendar through GitHub's GraphQL API and commits any change. It can also be run by hand from the Actions tab.

LeetCode and HackerRank have no public profile API, and their terms and robots.txt rule out scraping; LinkedIn's profile API is only for approved partners. So the LeetCode count and the HackerRank medals are checked by hand, and the page shows the date they were checked. To update one, edit the figure and its `checked` date in `data/profile.json`: on GitHub the workflow writes it into the page; locally, run `node tools/sync-profile-data.mjs --no-fetch`. If a hand-checked figure is more than 30 days old, the daily run shows a warning. LinkedIn is linked, with no figures.

## Projects shown

- **GiftGenius:** a full-stack gift discovery website (Java, Spring Boot, MySQL, React).
- **GENI AI:** a private, local-first AI study assistant for Windows (Python, Flask, SQLite, Ollama).
- **ScamShield AI:** a checker for scam ad links, ad text and SMS messages (Python, Flask).
- **Buy or Wait?:** an AI financial decision agent from HackerRank Orchestrate, September 2026 (Python).
- **Axon AI landing page:** a responsive React landing page from Frontend Battle 2026 (React, Vite).
- **This portfolio:** HTML, CSS and JavaScript.
- **DSA Journey:** Data Structures and Algorithms practice in Java and C++ (750 LeetCode problems solved by 11 December 2026).

## Contact

- GitHub: [Shubham-Bhavar](https://github.com/Shubham-Bhavar)
- LinkedIn: [shubhambhavar-](https://www.linkedin.com/in/shubhambhavar-/)
