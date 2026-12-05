# Shubham Bhavar — Portfolio

A single-page personal portfolio built with **HTML5, CSS3 and plain JavaScript**, with no frameworks and no build step. Two libraries, GSAP for motion and Three.js for the 3D hero stage, are copied into `vendor/` at fixed versions. The Inria Serif and IBM Plex Mono fonts are served from the site itself (`fonts/`, SIL Open Font License), so nothing is loaded from another server.

It is my project for the SkillMe web development internship:

- **Week 1:** "Your First Portfolio Page with HTML & CSS"
- **Week 2:** "Responsive Layout & Project Cards with JavaScript"

![The portfolio's hero on a desktop screen](docs/screenshots/portfolio-desktop.webp)

## Sections

Home · About me · Independent projects & practical experience · Education · Projects · Achievements · Technical skills · Coding profiles · Contact

Every link in the navigation jumps to its section, with smooth scrolling. A Download CV button in the hero and in Contact downloads my one-page CV as a PDF. Achievements are split into hackathon rankings, a scholarship and certificates.

## Week 2: responsive layout and JavaScript

All the JavaScript is in [`script.js`](script.js), loaded with `defer`.

- **Hamburger menu:** below 72rem the navigation hides behind a Menu button that only shows on phones and tablets. A click toggles an `open` class on the nav and keeps `aria-expanded` in step for screen readers. The menu closes when a link is chosen, on Escape (focus goes back to the button), on a tap outside the header and when the screen grows to desktop size.
- **Projects from data:** the project cards are no longer written in HTML. A `projects` array of objects (`title`, `description`, `tags`, `link`, plus optional screenshots and extra links) is turned into cards by `renderProjects()`, which clears the list and builds the cards with template literals. Adding a new object to the array adds a new card.
- **Filters:** All, HTML/CSS, JavaScript, Java and Python. Each button re-renders only the matching projects with `array.filter()`. The active button is teal and marked with `aria-pressed`, a status line announces how many projects are shown, and an empty state appears if nothing matches.
- **Safe rendering:** every value from the data is escaped before it goes into the page, and only `https:` links, in-page anchors and local files are allowed.
- **Mobile first:** cards stack in one column on phones, two on tablets and three on desktop; the screenshot galleries fold into panels; every link and button is at least 44px tall.
- **Tested** at 375px, 768px and 1440px, with and without reduced motion: no horizontal scrolling, the menu and every filter work with touch, mouse and keyboard, and the console shows no errors. The measured results and how they were taken, Lighthouse included, are in [`docs/AUDIT.md`](docs/AUDIT.md).

## Design, motion and 3D

The full design system (colour roles, type, spacing, components, motion rules, 3D rules and why each library was chosen or left out) is written up in [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md).

- **Motion with GSAP and CSS:** on desktop, GSAP ([`animations.js`](animations.js)) brings the hero in line by line while the portrait turns into place, and turns the portrait towards the mouse. On every screen, each section opens with its teal mark drawing across before the title rises, cards rise in small groups, and the ranks and the LeetCode total count up once. These are CSS animations started by [`reveal.js`](reveal.js), so phones download no animation library. The navigation marks the section you are reading. Nothing loops, and with reduced motion switched on nothing moves at all.
- **A real 3D stage with Three.js** ([`scene.js`](scene.js)): on desktop, a lit plinth with a teal edge, where the 3D avatar stands. A floor fades into the page, and the camera drifts slightly with the mouse. Three.js loads only on desktop, after the page has finished loading. Nothing is drawn while nothing moves or while the hero is off screen. Phones and tablets never download it.
- **A shorter phone page:** on phones, the principles, hackathon rankings and certificates become rows that swipe sideways, instead of long stacks. The page is about 15% shorter with nothing removed.
- **3D avatar:** on desktop, my own rigged 3D avatar (`assets/avatar.glb`, loaded by [`avatar.js`](avatar.js)) stands on the plinth in place of the photo. On the first page of a visit it makes a short entrance, once: a teal ring rises up the plinth and builds the avatar from the feet up, it turns towards you and blinks. Then it stands still and only turns its head towards the mouse. With reduced motion it simply stands there. Phones, tablets and browsers without a usable GPU keep the real photo, which is also what shows if the model fails to load. How the model was made, converted and checked (`node tools/check-avatar.mjs`) is in [`docs/AVATAR.md`](docs/AVATAR.md).
- **Performance and accessibility:** the fonts are served from the site with the first-screen styles preloaded. The portrait is painted at once, and phones show the hero with no entrance. Phones and tablets load about 31 KB of script and no animation library; the scroll entrances are CSS animations started by an IntersectionObserver, so the page is never measured for them. Every link stays reachable with the keyboard, and the 3D stage releases its GPU memory when the page is closed.

## What it uses

- **Semantic HTML:** `header`, `nav`, `main`, `section`, `article`, `figure`, `address` and `footer`.
- **CSS variables:** colours, fonts, font sizes, spacing, radius, shadows and transitions are defined once in `:root` and reused throughout.
- **Flexbox:** the navigation bar, the filter buttons, buttons and tag lists.
- **Hover lift:** project cards rise with `transform: translateY(-4px)` and a `transition`.
- **CSS Grid:** the hero, the project cards (one, two or three columns), the screenshot galleries and the card grids.
- **Responsive layout:** mobile first, with media queries at 30rem, 40rem, 48rem, 64rem and 72rem.
- **3D in CSS:** `perspective`, `preserve-3d` and `translateZ` layers in the hero portrait and its floating facts, a lead screenshot for each showcase project that stands turned in 3D, and keycap-style buttons. Without JavaScript, the portrait still turns towards the mouse using `:has()` and `:hover`.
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
├── style.css
├── script.js                # Week 2: menu, projects array, renderProjects(), filters
├── animations.js            # GSAP, desktop only: hero entrance, parallax, pointer tilt
├── reveal.js                # scroll entrances (CSS), count-ups, current section in the nav
├── scene.js                 # Three.js hero stage (desktop only)
├── avatar.js                # loads the rigged 3D avatar onto the stage (desktop only)
├── assets/
│   ├── avatar.glb           # the avatar the page loads (4.7 MB)
│   └── avatar-source.glb    # full conversion, kept locally only (git-ignored)
├── README.md
├── docs/
│   ├── DESIGN-SYSTEM.md     # tokens, components, motion and 3D rules, library choices
│   ├── AVATAR.md            # the 3D avatar: the model, its conversion and checks
│   ├── AUDIT.md             # final test results: Lighthouse, keyboard, filters, 3D
│   └── screenshots/         # screenshots used in this README
├── fonts/                   # Inria Serif and IBM Plex Mono (woff2, SIL OFL)
├── tools/
│   └── check-avatar.mjs     # checks an avatar .glb (rig, blink shapes, size)
├── vendor/
│   ├── gsap/                # GSAP 3.15.1 (desktop only)
│   └── three/               # Three.js r187, its licence and GLTFLoader (addons/)
├── files/
│   └── Shubham-Bhavar-Resume.pdf   # the CV behind the Download CV buttons
└── images/
    ├── logo-sb.webp         # SB monogram in the header
    ├── favicon-48.png       # browser tab icon
    ├── apple-touch-icon.png # home-screen icon
    ├── profile.webp         # the portrait shown on the page (profile.jpg is the original)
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

No build step is needed. Open `index.html` in any modern browser, or visit the live site: https://shubham-bhavar.github.io/skillme-portfolio/

## Projects shown

- **GiftGenius:** a full-stack gift discovery website (Java, Spring Boot, MySQL, React).
- **GENI AI:** a private, local-first AI study assistant for Windows (Python, Flask, SQLite, Ollama).
- **ScamShield AI:** a checker for scam ad links, ad text and SMS messages (Python, Flask).
- **Buy or Wait?:** an AI financial decision agent from HackerRank Orchestrate, September 2026 (Python).
- **Axon AI landing page:** a responsive React landing page from Frontend Battle 2026 (React, Vite).
- **This portfolio:** HTML, CSS and JavaScript.
- **DSA Journey:** Data Structures and Algorithms practice in Java and C++ (734 LeetCode problems solved).

## Contact

- GitHub: [Shubham-Bhavar](https://github.com/Shubham-Bhavar)
- LinkedIn: [shubhambhavar-](https://www.linkedin.com/in/shubhambhavar-/)
