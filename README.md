# Shubham Bhavar — Portfolio

A single-page personal portfolio built with **HTML5, CSS3 and plain JavaScript**, with no frameworks, no libraries and no build step. The Inria Serif and IBM Plex Mono fonts are served from the site itself (`fonts/`, SIL Open Font License), so nothing is loaded from another server.

It is my project for the four-week SkillMe full stack development internship, now completed:

- **Week 1:** "Your First Portfolio Page with HTML & CSS"
- **Week 2:** "Responsive Layout & Project Cards with JavaScript"
- **Week 3:** "Live GitHub Repos & Dark Mode"
- **Week 4:** "Contact Form, Accessibility & Going Live"

**Live site:** https://shubham-bhavar.github.io/skillme-portfolio/

![The portfolio's hero on a desktop screen](docs/screenshots/portfolio-desktop.webp)

## Sections

Home · Projects · What happens to one GiftGenius order · Skills · Check my skills (role check) · Achievements · Experience & education · Problem solving & coding profiles · Activity (GitHub heatmap) · My GitHub repos (live) · About · Contact

Every link in the navigation jumps to its section, with smooth scrolling. A Download CV button in the hero and in Contact downloads my one-page CV as a PDF. Achievements are split into hackathon rankings, a scholarship and certificates; my coding profiles (with my HackerRank medals: 1 silver, 2 bronze; and skill badges: Java, 5 stars, gold; SQL, 3 stars, silver) are in Problem solving. The certificates include the HackerRank Java (Basic) skill certificate with a link to verify it.

## Week 4: contact form, accessibility and going live

Week 4 finishes the site: a validated contact form, an accessibility pass, and controls that make the page something to use, not only to read. The form is section 7 of [`script.js`](script.js); the rest is in [`interactive.js`](interactive.js).

| Role check | Contact form |
| --- | --- |
| ![The role check: a sample Java backend role on the left, and on the right "11 of 13 skills are here" with a project beside each skill](docs/screenshots/portfolio-role-check.webp) | ![The contact form showing an error beside each invalid field](docs/screenshots/portfolio-contact.webp) |

### Contact form

- Name, email and message, each with its own `<label>`.
- On submit the page does not reload (`event.preventDefault()`). It checks that nothing is empty, that the email has a valid format and that the message has at least 20 characters (spaces around it do not count).
- Each error sits beside its field, says how to fix it, and is tied to the field with `aria-describedby` and `aria-invalid`. Focus moves to the first invalid field, and the text you typed stays.
- An error clears as soon as the field is corrected.
- A valid form shows a success message in an `aria-live="polite"` area and resets.
- **What happens to the message:** a static page cannot send email by itself. Without a Formspree form ID, the success message offers a button that opens the message in your email app, and says so. To receive messages directly, create a form on [Formspree](https://formspree.io) and put its ID in `data-formspree` on the form in `index.html`; the page then posts to it, and keeps your text if sending fails.

### Interactive features

- **Check a role, for recruiters:** paste a job description, or try a sample role. It lists the skills the role asks for that are on this page, each with the project that shows it, then the ones I know without a project here, the ones I am learning, and the ones I have not shown yet. It runs in the browser: nothing pasted is sent or stored.
- **The desk is a menu:** five 3D tiles open Activity, Projects, Skills, the role check and the terminal. Rings on the desk open my repositories (laptop), experience (notebook) and Contact (coffee), and switch the lamp.
- **A working terminal:** open it with its tile, then type `help`, `projects`, `open giftgenius`, `skills docker` or `theme`. The up arrow recalls earlier commands; Escape closes it.

### Accessibility

- Everything works with Tab and Enter alone, and every stop shows its focus.
- Form fields have at least 3 : 1 contrast at their edges, and all text meets WCAG AA.
- Lighthouse, on a local server on 25 December 2026: **Accessibility 100, Best Practices 100, SEO 100**, on mobile and desktop.

### What I learned

- Turning off the browser's own form bubbles (`novalidate`) means taking on their job: naming the problem, moving the focus and telling screen readers.
- An error message has to say what to do next, not only that something is wrong.
- Matching words in a job description is harder than it looks: "Java" is inside "JavaScript", and "C" is also a vitamin. Each skill needed its own pattern and a test.
- A picture can be decoration and a menu at the same time: the drawing stays hidden from screen readers, and real links and buttons sit on top of it.

## Week 3: live GitHub repos and dark mode

Week 3 connects the page to real data and adds a second theme. Both are in [`script.js`](script.js) (sections 5 and 6), in plain JavaScript.

| My GitHub repos, Dark Calm Teal | My GitHub repos, Light |
| --- | --- |
| ![The My GitHub repos section in the dark theme: a language dropdown, my eight main repositories and a "+11 More repos" button](docs/screenshots/portfolio-repos-dark.webp) | ![The same section in the light theme](docs/screenshots/portfolio-repos-light.webp) |

### Features

- **My GitHub repos:** a section after the activity heatmap that loads my public repositories from the GitHub REST API each time the page opens. It shows my eight most important ones; "More repos" opens the rest (19 in all today, forks and the profile README left out), and a language dropdown narrows them.
- **Repository cards:** name, description (or "No description yet"), main language (or "Not set"), star count, last update and a link to the repository. The whole card is the link.
- **Sorting:** my eight main repositories first (`KEY_REPOS` in `script.js`), then the most starred, then the most recently updated.
- **States:**
  - "Loading..." until the data arrives, then removed;
  - a readable error message with a "Try again" button and a link to my GitHub if the request fails;
  - its own message when GitHub's hourly limit is reached;
  - under any of these messages, my list as last saved (`data/repos.json`, refreshed daily), with its date, so a visitor never meets an empty section;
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
  - the first eight and the rest, the language filter, escaping, keyboard focus, and the toggle beside the open phone menu.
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

The filter buttons are built from a `filters` list (label and category). One delegated click listener handles every filter button (and the "Show all projects" button of an empty category), so re-rendering never adds duplicate listeners. A click calls `projects.filter((project) => project.category === filter.category)` (or, for All, takes the first three until "Show all 7 projects" is pressed) and passes the result to `renderProjects()`. The chosen button gets the `is-active` class (`classList.add` / `classList.remove`) and `aria-pressed="true"`, and turns teal. A status line reads "Showing 3 of 7 projects: Python / AI". If a category has no projects, the list shows "No projects match this filter yet." with a button to show all projects again.

### JavaScript concepts used

`querySelector`, `querySelectorAll`, `addEventListener`, `classList.toggle`, `classList.add` / `remove`, arrays of objects, `filter`, `map`, `forEach` and template literals.

### Tested

At 375px, 390px, 768px, 1024px and 1440px, with and without reduced motion: no horizontal scrolling, the hamburger shows only below desktop width, the menu opens and closes, every filter shows the right projects, a new object in the array adds a card, and the console shows no errors. The measured results and how they were taken, Lighthouse included, are in [`docs/AUDIT.md`](docs/AUDIT.md).

## Technologies

HTML5, CSS3 (custom properties, Flexbox, Grid, media queries) and plain JavaScript (ES2020), with the Fetch API, the GitHub REST API and `localStorage`. No framework, library or build step. GitHub Pages hosts the site, and a GitHub Actions workflow refreshes the GitHub activity data.

## Design and motion

The full design system (colour roles, type, layout, components and motion rules) is in [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md). The layout and motion were inspired by Sushmita Dasari's portfolio; the code is written for this site, in its own colours and with its own content.

- **A 3D desk that stands on the page:** the hero shows a 3D illustration of me at my desk. Its wall is cut away, so there is no box around it, and it has its own light for day and for night. The illustration was made with an AI image tool; my real photo is in About and on the ID card.
  - **He is at work, and his work shows:** he programs, and every key writes a letter of his code in light on the wall behind him. He runs it, and the answer stands large on the wall: the first program says "Hello!", the others count my projects or contributions. The screen lights him, the SB on the laptop lights up, and one small teal cube (one contribution) flies into a tile. The tile turns in 3D and its parts move: the gear rotates, the cubes ripple, the tick draws itself. He looks up, leans back, and goes back to typing.
  - **He is not only a coder:** after every other program he takes a moment. He leans back with his chin up and turns to the visitor, and a light rises behind him and catches his hair and shoulders. His coffee steams.
  - **It answers you:** he looks at the pointer, a tile moves when you point at it, and a press on him makes him run his code. One WebGL shader bends and lights the picture ([`desk.js`](desk.js), no library); the tiles are 24 rendered pictures each. He stops when the lamp is switched off and when he is out of sight. With reduced motion it is a plain picture.
  - A small depth map (1 KB) shifts near things more than far ones as the mouse moves.
- **Real-looking 3D objects:** a parcel, a tool tote, a clipboard, a trophy, a graduation cap, a commit skyline, a folder and an envelope beside the headings, and a medal, rosette or scroll on every award. Each is a strip of 19 rendered angles: it turns as the page scrolls and follows the mouse, always passing through the angles in between, so the light runs over the metal. I render them from code (a small path tracer) on a polished surface, with soft light from the top left, in the colours of the desk. AVIF, with WebP for older browsers.
- **Seven rules for the 3D:** PBR materials, soft shadows, HDRI lighting, a mirror floor, a soft beam in the air with the object's shadow in it, a small particle system (fine dust in the light, [`air.js`](air.js)) and one colour grade for all. Everything heavy is rendered beforehand; the browser only draws the dust, and only while something moves ([how](docs/DESIGN-SYSTEM.md#seven-rules-for-everything-in-3d)).
- **A laptop for the first project:** its screenshots run on the screen of a rendered laptop.
- **Cards with depth:** they swing up once as they arrive and lean up to 3° towards the mouse. One hairline border and one soft shadow each, and only where a card holds something: projects, skills, contacts and results stand on the page itself.
- **The signature:** a small teal cube on the role line, "Real data", the current navigation link and the timeline milestones.
- **The opening, once per visit (about 2.5 s):** my SB logo writes itself stroke by stroke, gains depth and turns in 3D, then flies down and lands exactly on the SB of the laptop in the desk picture. The lamp comes on and my name rises. A key, a tap or scrolling ends it at once; later pages of the visit and reduced motion skip it. It is SVG and transforms in `opening.js`, with no library.
- **Results line:** four results along the bottom of the hero (my HackerRank and TechVerse ranks, LeetCode problems and GitHub contributions), each a link to its proof, with a scroll cue beside them.
- **The first screen:** my role and "Open to internships" in one short line, then my name, one sentence and two buttons. On phones the desk comes straight after the name, so the first screen shows it.
- **Case studies:** every project card opens into a full-screen page: the problem, what I built, features, how it fits together, what was hard, the decisions and the limits. The card's picture grows into the large one, and closing puts you back exactly where you were. Each has its own address (for example [`#case-giftgenius`](https://shubham-bhavar.github.io/skillme-portfolio/#case-giftgenius)), Enter opens the next one, and Back and Escape close it. Every fact comes from the project's README or code.
- **Larger movements:** a menu link opens its section as a circle from the click; the desk comes closer while you scroll (wide screens); About rises like water and my portrait settles from a drop into its arch; achievement cards turn over to show the details and a link. No library: View Transitions, scroll-driven animation and `clip-path`. A browser without them shows the same content without the movement.
- **Link preview:** sharing the address shows a card with my name and desk (`images/social-card.jpg`).
- **Portrait:** my photo in an arched frame, in About, beside the introduction. It tilts slightly under the mouse.
- **About, pinned:** my student ID card hangs beside four principles on paper notes. The card is a real solid with a readable barcode of my name. A button turns it over; the back has a QR code that opens this page on a phone.

  ![My student ID card on its lanyard, beside four paper notes with my principles](docs/screenshots/portfolio-about.webp)

- **Core stack first:** Java, Spring Boot, MySQL, React and Python as five glossy keys. They go down under the pointer like real ones, and each leads to the work that proves it. "All my skills" opens everything else on small keys: point at one, or press it, to see where I used it.

  ![Five glossy keys for Java, Spring Boot, MySQL, React and Python, each with the work that shows it](docs/screenshots/portfolio-skills.webp)

- **Short first, details on demand:** three projects, five skills and one sentence each. "Show all 7 projects", "All my skills" and the case studies hold the rest.
- **Projects:** the first card is large; the others stand two in a row with their pictures and texts on the same lines. Previous and next move through a project's screenshots, the large card also has thumbnails, and a picture opens full size in a dialog, with the arrow keys and Escape. The picture, the title and the Case study link all open the case study.
- **Real pictures for every project:** ScamShield AI, Axon AI and this portfolio have screenshots of the running apps (ScamShield ran on my computer with its built-in rules, without the paid API). Buy or Wait and DSA have no screen, so they show real output: one balance forecast from the contest data, and one of my Java solutions with the number of files in the repository.
- **On scroll:** sections rise in, project screenshots wipe open, the experience line draws itself and the footer signature writes itself. The header hides while you scroll down and returns on the way up.
- **Clear order:** four text sizes (14, 16, 22–28 and 40–72px) and spacing on an 8-point grid, so each section has one heading, its titles, its text and its controls.
- **Studio light on the desk:** three lights, as in a portrait studio. A large soft one from the front left, a thin one from behind along my hair and shoulder, and one on the wall behind, which fades into the page.
- **Ambient light and glass:** one soft, still light behind each 3D object, and see-through cards that let it through. Only the header blurs what passes under it.
- **Dark Calm Teal:** a near-black charcoal page (`#080B10`) with darker cards and quiet borders, and one teal accent (`#35C9AC`) kept for buttons, links, active states and small highlights. The background is still: no grids, no neon and no light that follows the mouse. Section headlines are in one colour.
- **Light theme, Sea Glass:** the same page on a soft grey-green (`#CFE0D9`) instead of white, with lighter cards and a deep teal (`#06584B`) that reads as text. Because the page is not white, the light around the 3D objects really shines. Layout, type and motion are the same in both themes.
- **Cursor and hover:**
  - a teal cursor with a trailing ring, with different states for links, buttons, project pictures and text, and a faint ripple on click
  - project pictures tilt very slightly towards the mouse and gain a thin teal outline
  - buttons lean a few pixels towards the mouse
  - underlines that draw in
- **One GiftGenius order, step by step:** from the browser to "confirmed" in five steps, each with the lines of the public code that do it. What the project does, and what it does not do yet, is in its case study.
- **One of my solutions at work:** LeetCode 41 (First Missing Positive) runs in the page on three rows of numbers, with the line of Java at work marked ([`walkthrough.js`](walkthrough.js)).
- **Skills with proof:** a raised key was used in a project, a flat one I know without a project here, a dashed one I am learning.
- **Small touches:** skills that tell you which project used them, and every coding profile (GitHub, LeetCode, HackerRank, LinkedIn) one click from the hero and the contact section.
- **Commit log:** my real GitHub contributions for the last year as a heatmap ([`heatmap.js`](heatmap.js), data in `data/contributions.json`), with the arrow keys to move between days.
- **Reduced motion and performance:** with reduced motion switched on nothing moves on its own and everything is shown at once: no entrance, the terminal fully typed, the forecast fully drawn. On touch screens and with reduced motion there is no custom cursor, tilt or magnetic pull. On phones the terminal sits below the desk. Nothing loops: the terminal types once and the forecast draws once when it comes into view. All pointer effects share one listener and one animation loop that stops when nothing moves. No animation library is loaded; all motion is CSS, started by [`motion.js`](motion.js).

## What it uses

- **Semantic HTML:** `header`, `nav`, `main`, `section`, `article`, `figure`, `address` and `footer`.
- **CSS variables:** fonts, spacing, radius and transitions are defined once in `:root`. Colours are defined twice, the light values on `:root` and the dark values on `body.dark`, and everything else reads them, so one class switches the theme.
- **Flexbox:** the navigation bar, the filter buttons, buttons and tag lists.
- **Hover states:** links, buttons and cards change colour or shift slightly, with a `transition`.
- **CSS Grid:** the hero, the project cards (with `subgrid`), the heatmap, the skills, the award cards and the ID card.
- **Responsive layout:** mobile first, with media queries at 40rem, 48rem, 64rem and 72rem.
- **Modern CSS:** 3D transforms with `preserve-3d` for the tiles and rings in front of the desk, `clip-path` wipes, cubes and the circular menu, scroll-driven animation for the progress bar and the desk, and `mix-blend-mode` for the portrait.
- **Print and high contrast:** a print layout for paper or PDF, and support for Windows contrast themes (`forced-colors`).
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
├── 404.html                 # shown by GitHub Pages for a wrong address
├── style.css                # tokens, layout, components, all animations
├── script.js                # menu, projects array, renderProjects(), filters (Week 2);
│                            # theme toggle, loadRepos() (Week 3); contact form (Week 4)
├── interactive.js           # the lamp, the terminal, the role check (Week 4)
├── opening.js               # the opening: the SB logo lands on the laptop
├── motion.js                # reveals, turning objects, header, pointer effects
├── desk.js                  # the living desk: he types, a cube flies, a tile moves (loaded when idle)
├── cinema.js                # the large movements: circle, water, zoom helper, card turns
├── portal.js                # the full-screen case study (loaded when near)
├── case-studies.js          # the texts of the seven case studies
├── walkthrough.js           # one GiftGenius order and one solution, step by step
├── air.js                   # dust in the light around the 3D objects
├── heatmap.js               # the GitHub contribution heatmap (loaded when near)
├── data/
│   ├── contributions.json   # snapshot of my public GitHub calendar
│   ├── repos.json           # my public repositories, shown when the GitHub API fails
│   └── profile.json         # LeetCode and HackerRank figures, entered by hand
├── tools/
│   ├── check-csp.mjs           # checks the security policy against the inline scripts
│   ├── sync-profile-data.mjs   # refreshes the data and the figures in index.html
│   └── sync-profile-data.test.mjs   # failure tests: node tools/sync-profile-data.test.mjs
├── .github/workflows/
│   └── refresh-data.yml     # runs the tool every day with GitHub's API
├── README.md
├── SECURITY_DEPLOYMENT_REPORT.md   # security audit, browser tests, how to deploy and go back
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
    ├── profile.webp         # the portrait (profile.jpg is the original)
    ├── studio/              # the desk (day, night, depth map) and its tiles
    ├── keys/                # the five core skills, 6 positions each
    ├── air/                 # the soft light around the 3D objects, and the lamp's cone
    ├── objects/             # the 3D objects, 19 angles each (AVIF, WebP), and the laptop
    ├── social-card.jpg      # the picture shown when the link is shared
    ├── certifications/      # hackathon and skill certificates
    └── projects/
        ├── giftgenius/      # GiftGenius screenshots
        ├── geni-ai/         # GENI AI screenshots
        ├── scamshield-ai/   # ScamShield AI screenshots
        ├── axon-ai/         # Axon AI screenshots
        └── portfolio/       # screenshots of this site
```

## Screenshots

| Projects | Phones |
| --- | --- |
| ![The Projects section on desktop: GiftGenius on the screen of a laptop, with its rank, technologies and links beside it](docs/screenshots/portfolio-projects.webp) | ![Three phone screens: the first screen with the name and 3D desk, the first project on its laptop and the four paper notes](docs/screenshots/portfolio-mobile.webp) |

| Light theme | Light theme on phones |
| --- | --- |
| ![The hero in the light theme on a desktop screen](docs/screenshots/portfolio-light.webp) | ![Three phone screens in the light theme: the hero, the five core skills as keys and the medals](docs/screenshots/portfolio-mobile-light.webp) |

## Run it

No build step is needed. Open `index.html` in any modern browser, or serve the folder (for example `python -m http.server`), or visit the live site: https://shubham-bhavar.github.io/skillme-portfolio/

## Security

A Content Security Policy in `index.html` lists what the page may load and run: its own files, GitHub's API and Formspree. The two inline scripts are allowed by their hash, so after editing one, run `node tools/check-csp.mjs --write`; without the new hash the browser blocks the script. The daily workflow checks this too. Findings, tests and deployment steps are in [SECURITY_DEPLOYMENT_REPORT.md](SECURITY_DEPLOYMENT_REPORT.md).

## Profile data

The GitHub figures (the heatmap and its totals) refresh every day: the `Refresh profile data` workflow reads the contribution calendar and my repository list through GitHub's official API and commits any change. It can also be run by hand from the Actions tab.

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
