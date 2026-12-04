# Shubham Bhavar — Portfolio

A single-page personal portfolio built with **HTML5 and CSS3 only**, with no JavaScript and no frameworks. The only external file is the Inria Serif font, loaded from Google Fonts.
It is my Week 1 project for the SkillMe web development internship: "Your First Portfolio Page with HTML & CSS".

## Sections

Home · About me · Independent projects & practical experience · Education · Projects · Achievements · Technical skills · Coding profiles · Contact

Every link in the navigation jumps to its section, with smooth scrolling. On phones and tablets the links fold into a Menu button, built with `<details>` and `:has()` instead of JavaScript.

Each project has its own screenshot gallery: GiftGenius (8 screenshots) and GENI AI (5). Achievements are split into hackathon rankings, a scholarship and certificates.

## What it uses

- **Semantic HTML:** `header`, `nav`, `main`, `section`, `article`, `figure`, `address` and `footer`.
- **CSS variables:** colours, fonts, font sizes, spacing, radius, shadows and transitions are defined once in `:root` and reused throughout.
- **Flexbox:** the navigation bar, the row of project cards, buttons and tag lists.
- **CSS Grid:** the hero, the screenshot gallery and the card grids.
- **Responsive layout:** tested at 375px (phone), 768px (tablet) and 1440px (desktop).
- **3D in pure CSS, used in a few places:** `perspective`, `preserve-3d` and `translateZ` layers in the hero, a hero portrait that turns towards the mouse using `:has()` and `:hover` (no JavaScript), a lead screenshot for each project that stands turned in 3D, section titles and cards that stand up on scroll with `animation-timeline: view()`, and keycap-style buttons. All motion is off when the visitor prefers reduced motion.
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
├── README.md
└── images/
    ├── profile.webp         # the portrait shown on the page (profile.jpg is the original)
    ├── certifications/      # hackathon certificates
    └── projects/
        ├── giftgenius/      # GiftGenius screenshots
        └── geni-ai/         # GENI AI screenshots
```

## Run it

No build step is needed. Open `index.html` in any modern browser.

## Projects shown

- **GiftGenius:** a full-stack gift discovery website (Java, Spring Boot, MySQL, React).
- **GENI AI:** a private, local-first AI study assistant for Windows (Python, Flask, SQLite, Ollama).
- **DSA Journey:** Data Structures and Algorithms practice in Java and C++ (734 LeetCode problems solved).

## Contact

- GitHub: [Shubham-Bhavar](https://github.com/Shubham-Bhavar)
- LinkedIn: [shubhambhavar-](https://www.linkedin.com/in/shubhambhavar-/)
