# Shubham Bhavar — Portfolio

A single-page personal portfolio built with **HTML5, CSS3 and plain JavaScript**, with no frameworks, no libraries and no build step. The Inria Serif and IBM Plex Mono fonts are served from the site itself (`fonts/`, SIL Open Font License), so nothing is loaded from another server.

It is my project for the SkillMe web development internship:

- **Week 1:** "Your First Portfolio Page with HTML & CSS"
- **Week 2:** "Responsive Layout & Project Cards with JavaScript"

![The portfolio's hero on a desktop screen](docs/screenshots/portfolio-desktop.webp)

## Sections

Home · Numbers · About · Activity (GitHub heatmap) · Projects · Skills · Achievements & coding profiles · Experience & education · Contact

Every link in the navigation jumps to its section, with smooth scrolling. A Download CV button in the hero and in Contact downloads my one-page CV as a PDF. Achievements are split into hackathon rankings, a scholarship and certificates.

**Live site:** https://shubham-bhavar.github.io/skillme-portfolio/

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

HTML5, CSS3 (custom properties, Flexbox, Grid, media queries) and plain JavaScript (ES2020). No framework, library or build step. GitHub Pages hosts the site, and a GitHub Actions workflow refreshes the GitHub activity data.

## Design and motion

The full design system (colour roles, type, layout, components and motion rules) is in [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md). The layout and motion were inspired by Sushmita Dasari's portfolio; the code is written for this site, in its own colours and with its own content.

- **Opening, once per visit:** the SB monogram draws itself and lifts away, then my name rises out of line masks and the rest of the hero follows. Later pages of the same visit skip it.
- **Portrait in an arch:** my photo in an arched frame inside three orbits labelled with my stack, with dots travelling round them, with two floating badges for my best hackathon results. It tilts slightly and catches a sheen under the mouse.
- **On scroll:** sections rise in, numbers count up once, project screenshots wipe open, the experience line draws itself and the footer signature writes itself. The header hides while you scroll down and returns on the way up.
- **Ambient light:** a soft, multi-coloured light behind the page, like an aurora: cyan, violet, blue, pink, emerald and amber at low opacity, with each section in its own pair of colours that blend into the next. Three large orbs drift slowly behind the hero, and on desktop a soft light follows the mouse in the colours of the section in view. The light always sits under the text, and text contrast was measured against it.
- **Cursor and hover:**
  - a glowing teal cursor with a trailing ring, with different states for links, buttons, project pictures and text, and a faint ripple on click
  - project pictures tilt slightly towards the mouse, with a light along their border
  - magnetic buttons
  - underlines that draw in
  - a light that follows the mouse over skill panels and award cards
- **Small touches:** a ticker of results, and skills that tell you which project used them.
- **Commit log:** my real GitHub contributions for the last year as a heatmap ([`heatmap.js`](heatmap.js), data in `data/contributions.json`), with the arrow keys to move between days.
- **Reduced motion and performance:** with reduced motion switched on nothing moves on its own and everything is shown at once. On touch screens and with reduced motion there is no custom cursor, tilt, magnetic pull or pointer light, but the still ambient light remains. Loops pause while off screen. All pointer effects share one listener and one animation loop that stops when nothing moves. No animation library is loaded; all motion is CSS, started by [`motion.js`](motion.js).

## What it uses

- **Semantic HTML:** `header`, `nav`, `main`, `section`, `article`, `figure`, `address` and `footer`.
- **CSS variables:** colours, fonts, font sizes, spacing, radius, shadows and transitions are defined once in `:root` and reused throughout.
- **Flexbox:** the navigation bar, the filter buttons, buttons and tag lists.
- **Hover states:** skills, contact cards and links rise or shift slightly with `transform` and a `transition`.
- **CSS Grid:** the hero, the project rows, the heatmap, the skill panels, the award cards and the screenshot galleries.
- **Responsive layout:** mobile first, with media queries at 40rem, 48rem, 64rem and 72rem.
- **Modern CSS:** container query units for the orbit sizes, `clip-path` wipes and the circular menu, scroll-driven animation for the progress bar, and `mix-blend-mode` for the portrait.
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
├── script.js                # Week 2: menu, projects array, renderProjects(), filters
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
    ├── certifications/      # hackathon certificates
    └── projects/
        ├── giftgenius/      # GiftGenius screenshots
        └── geni-ai/         # GENI AI screenshots
```

## Screenshots

| Projects | Phones |
| --- | --- |
| ![The Projects section on desktop with the JavaScript / Frontend filter active, showing 2 of 7 projects, with Live demo and GitHub buttons](docs/screenshots/portfolio-projects.webp) | ![Three phone screens: the hero, the open hamburger menu and the projects filtered to Python / AI](docs/screenshots/portfolio-mobile.webp) |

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
- **DSA Journey:** Data Structures and Algorithms practice in Java and C++ (739 LeetCode problems solved by 6 December 2026).

## Contact

- GitHub: [Shubham-Bhavar](https://github.com/Shubham-Bhavar)
- LinkedIn: [shubhambhavar-](https://www.linkedin.com/in/shubhambhavar-/)
