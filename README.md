# Shubham Bhavar — Portfolio

A single-page personal portfolio built with **HTML5, CSS3 and plain JavaScript**, with no frameworks, no libraries and no build step. The Inria Serif and IBM Plex Mono fonts are served from the site itself (`fonts/`, SIL Open Font License), so nothing is loaded from another server.

It is my project for the SkillMe web development internship:

- **Week 1:** "Your First Portfolio Page with HTML & CSS"
- **Week 2:** "Responsive Layout & Project Cards with JavaScript"

![The portfolio's hero on a desktop screen](docs/screenshots/portfolio-desktop.webp)

## Sections

Home · Numbers · About · Activity (GitHub heatmap) · Projects · Skills · Achievements & coding profiles · Experience & education · Contact

Every link in the navigation jumps to its section, with smooth scrolling. A Download CV button in the hero and in Contact downloads my one-page CV as a PDF. Achievements are split into hackathon rankings, a scholarship and certificates.

## Week 2: responsive layout and JavaScript

All the JavaScript is in [`script.js`](script.js), loaded with `defer`.

- **Hamburger menu:** below 72rem the navigation hides behind a Menu button that only shows on phones and tablets. A click toggles an `open` class on the nav and keeps `aria-expanded` in step for screen readers. The menu closes when a link is chosen, on Escape (focus goes back to the button), on a tap outside the header and when the screen grows to desktop size.
- **Projects from data:** the project cards are no longer written in HTML. A `projects` array of objects (`title`, `description`, `tags`, `link`, plus optional screenshots and extra links) is turned into cards by `renderProjects()`, which clears the list and builds the cards with template literals. Adding a new object to the array adds a new card.
- **Filters:** All, HTML/CSS, JavaScript, Java and Python. Each button re-renders only the matching projects with `array.filter()`. The active button is teal and marked with `aria-pressed`, a status line announces how many projects are shown, and an empty state appears if nothing matches.
- **Safe rendering:** every value from the data is escaped before it goes into the page, and only `https:` links, in-page anchors and local files are allowed.
- **Mobile first:** project rows stack on phones and sit side by side, alternating, on desktop; the screenshot galleries fold into panels; every link and button is at least 44px tall on phones.
- **Tested** at 375px, 768px and 1440px, with and without reduced motion: no horizontal scrolling, the menu and every filter work with touch, mouse and keyboard, and the console shows no errors. The measured results and how they were taken, Lighthouse included, are in [`docs/AUDIT.md`](docs/AUDIT.md).

## Design and motion

The full design system (colour roles, type, layout, components and motion rules) is in [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md). The layout and motion were inspired by Sushmita Dasari's portfolio; the code is written for this site, in its own colours and with its own content.

- **Opening, once per visit:** the SB monogram draws itself and lifts away, then my name rises out of line masks and the rest of the hero follows. Later pages of the same visit skip it.
- **Portrait in an arch:** my photo in an arched frame inside three orbits labelled with my stack, with dots travelling round them, with two floating badges for my best hackathon results. It tilts slightly and catches a sheen under the mouse.
- **On scroll:** sections rise in, numbers count up once, project screenshots wipe open, the experience line draws itself and the footer signature writes itself. The header hides while you scroll down and returns on the way up.
- **Small touches:** magnetic buttons, a light that follows the mouse over the hero, skill panels and award cards, a ticker of results, and skills that tell you which project used them.
- **Commit log:** my real GitHub contributions for the last year as a heatmap ([`heatmap.js`](heatmap.js), data in `data/contributions.json`), with the arrow keys to move between days.
- **Reduced motion and performance:** with reduced motion switched on nothing moves on its own and everything is shown at once. Loops pause while off screen. No animation library is loaded; all motion is CSS, started by [`motion.js`](motion.js).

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
| ![The Projects section on desktop with the JavaScript filter active, showing 5 of 7 projects](docs/screenshots/portfolio-projects.webp) | ![Three phone screens: the hero, the open hamburger menu and the projects filtered to Python](docs/screenshots/portfolio-mobile.webp) |

## Run it

## Profile data

The GitHub figures (the heatmap and its totals) refresh every day: the `Refresh profile data` workflow reads the contribution calendar through GitHub's GraphQL API and commits any change. It can also be run by hand from the Actions tab.

LeetCode and HackerRank have no public profile API, and their terms and robots.txt rule out scraping; LinkedIn's profile API is only for approved partners. So the LeetCode count and the HackerRank medals are checked by hand, and the page shows the date they were checked. To update one, edit the figure and its `checked` date in `data/profile.json`: on GitHub the workflow writes it into the page; locally, run `node tools/sync-profile-data.mjs --no-fetch`. If a hand-checked figure is more than 30 days old, the daily run shows a warning. LinkedIn is linked, with no figures.

No build step is needed. Open `index.html` in any modern browser, or visit the live site: https://shubham-bhavar.github.io/skillme-portfolio/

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
