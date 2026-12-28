/* =========================================================
   Shubham Bhavar — portfolio script

   1. Mobile navigation (the hamburger menu)
   2. Project data: the `projects` array
   3. Rendering: renderProjects() builds one case row per project
   4. Filters: re-render only the matching projects
   5. Theme: Dark Calm Teal (default) or Light, saved in localStorage
   6. GitHub repos: loaded live from the GitHub REST API
   7. Contact form: checked here, with an error beside each field

   The studio controls, the terminal and the role-fit tool live in
   interactive.js. The animations (opening sequence, reveals, pointer effects,
   the contribution heatmap) live in motion.js; the large movements (the
   hero zoom, jumps between sections, case studies) in cinema.js.

   Loaded with `defer`, so the HTML is parsed before it runs.
   ========================================================= */

"use strict";


/* =========================================================
   1. MOBILE NAVIGATION
   Below 72rem the navigation hides behind a button. The button
   toggles an `open` class on the nav and keeps `aria-expanded`
   in step, so screen readers know whether the menu is open.
   The open menu covers the screen, so the page behind it stops
   scrolling. It closes when a link is chosen, on Escape, on a
   tap outside the header or on the empty part of the open menu,
   and when the screen grows to desktop.
   ========================================================= */

const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const desktopQuery = window.matchMedia("(min-width: 72rem)");

function isMenuOpen() {
  return navToggle.getAttribute("aria-expanded") === "true";
}

function setMenuOpen(open, { returnFocus = false } = {}) {
  navToggle.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
  header.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);

  if (!open && returnFocus) {
    navToggle.focus();
  }
}

if (header && navToggle && nav) {
  // Each menu item knows its place, so the CSS can stagger them in.
  nav.querySelectorAll(".site-nav__item").forEach((item, index) => {
    item.style.setProperty("--i", index);
  });

  navToggle.addEventListener("click", () => {
    setMenuOpen(!isMenuOpen());
  });

  // A chosen link closes the menu; the page then scrolls to it. The
  // logo counts too: it stays visible above the open menu.
  header.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  // Escape closes the menu and puts focus back on the button.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen()) {
      setMenuOpen(false, { returnFocus: true });
    }
  });

  // A tap or click outside the header closes it. The open menu
  // fills the screen, so a tap on its empty space, away from any
  // link or button, counts as outside too.
  document.addEventListener("click", (event) => {
    if (!isMenuOpen()) return;
    const onEmptyMenu = nav.contains(event.target) && !event.target.closest("a, button");
    if (!header.contains(event.target) || onEmptyMenu) {
      setMenuOpen(false);
    }
  });

  // Tabbing out of the header closes it too, so the open menu
  // never covers the part of the page that has focus.
  header.addEventListener("focusout", (event) => {
    if (isMenuOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) {
      setMenuOpen(false);
    }
  });

  // On desktop the navigation is always visible: reset the menu.
  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) {
      setMenuOpen(false);
    }
  });
}


/* =========================================================
   2. PROJECT DATA
   Each project is one object with these fields:
     title        the project name
     description  one or two plain sentences
     tags         technologies, shown on the card
     category     "Java", "JavaScript" or "Python": the filter
                  the project belongs to
     link         the live demo (left out when there is none)
     github       the source code on GitHub (left out when the
                  code is private)
   Each project also has a case study with the same id, in
   case-studies.js (portal.js draws it, cinema.js opens it).
   Optional fields add more to a card:
     id (used for the card's anchor), githubText, moreLinks,
     note, stat, lead (one large screenshot) and gallery (more
     screenshots), kind (a short label above the title), stats
     (up to two figures) and panel (for projects that have no
     screen of their own: balance or solution, see PANELS).

   To add a project, add one more object to this array: a new
   card appears, and the filter counts update, with no HTML
   changes.
   ========================================================= */

const GITHUB = "https://github.com/Shubham-Bhavar";
// The LeetCode count is written once, into index.html, by tools/sync-profile-data.mjs.
const LEETCODE_SOLVED = `${document.querySelector('[data-sync="leetcode-solved"]')?.textContent.trim() ?? ""}+`;

const projects = [
  {
    id: "giftgenius",
    title: "GiftGenius",
    kind: "Full-stack · Live",
    stats: [
      { value: "Rank 4", label: "of 1,500+ at TechVerse" },
      { value: "7", label: "question gift finder" },
    ],
    description:
      "A full-stack gift discovery website that helps users find suitable gifts based on occasions, recipients, budgets and categories.",
    tags: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "MySQL", "React", "Vite", "JavaScript"],
    category: "Java",
    link: "https://giftgenius-sigma.vercel.app/",
    github: `${GITHUB}/GiftGenius-AI-Powered-Gift-Website-for-All-`,
    lead: {
      src: "images/projects/giftgenius/giftgenius-home-light.webp",
      small: "images/projects/giftgenius/giftgenius-home-light-720.webp",
      width: 1440,
      height: 900,
      alt: "GiftGenius home page in light mode, with the headline “Find the Perfect Gift for Every Occasion”, buttons to explore gifts or start the gift finder, and a collage of gift photos.",
      caption: "Home page with routes to the shop and the gift finder",
    },
    gallery: [
      {
        src: "images/projects/giftgenius/giftgenius-gift-finder-quiz.webp",
        small: "images/projects/giftgenius/giftgenius-gift-finder-quiz-720.webp",
        width: 1440,
        height: 900,
        alt: "Step 6 of 7 of the GiftGenius gift finder, asking “What's your budget?” with four price ranges to choose from.",
        caption: "Seven-question gift finder",
      },
      {
        src: "images/projects/giftgenius/giftgenius-gift-finder-results.webp",
        small: "images/projects/giftgenius/giftgenius-gift-finder-results-720.webp",
        width: 1440,
        height: 900,
        alt: "GiftGenius gift finder results for a partner's anniversary, showing each suggested gift with a match percentage and a checklist of reasons such as budget fit and occasion.",
        caption: "Results with a match score and the reasons for each suggestion",
      },
      {
        src: "images/projects/giftgenius/giftgenius-shop-catalogue.webp",
        small: "images/projects/giftgenius/giftgenius-shop-catalogue-720.webp",
        width: 1440,
        height: 900,
        alt: "GiftGenius shop page listing 20 gifts, with search, category, price and sort filters and occasion buttons such as Birthday and Anniversary.",
        caption: "Gift catalogue with search, filters and occasion tags",
      },
      {
        src: "images/projects/giftgenius/giftgenius-product-personalisation.webp",
        small: "images/projects/giftgenius/giftgenius-product-personalisation-720.webp",
        width: 1440,
        height: 900,
        alt: "GiftGenius product page for an Engraved Timepiece, with price, rating, fields for a custom name and a gift message, a quantity selector and an Add to Cart button.",
        caption: "Product page with free personalisation",
      },
      {
        src: "images/projects/giftgenius/giftgenius-gift-studio.webp",
        small: "images/projects/giftgenius/giftgenius-gift-studio-720.webp",
        width: 1440,
        height: 900,
        alt: "GiftGenius Gift Studio page, where shoppers choose a reveal experience such as Royal Luxury Reveal or Birthday Surprise and a theme and wrapping colour for the gift box.",
        caption: "Gift Studio for previewing the gift box and its reveal",
      },
      {
        src: "images/projects/giftgenius/giftgenius-home-dark-mode.webp",
        small: "images/projects/giftgenius/giftgenius-home-dark-mode-720.webp",
        width: 1440,
        height: 900,
        alt: "GiftGenius home page in dark mode.",
        caption: "Dark mode",
      },
      {
        src: "images/projects/giftgenius/giftgenius-home-mobile.webp",
        width: 780,
        height: 1688,
        alt: "GiftGenius home page on a mobile screen, with the menu collapsed into a button.",
        caption: "Responsive layout on mobile",
        phone: true,
      },
    ],
  },
  {
    id: "geni-ai",
    title: "GENI AI",
    kind: "Local AI · Personal",
    stats: [
      { value: "Local", label: "model, through Ollama" },
      { value: "SQLite", label: "notes stay on my laptop" },
    ],
    description:
      "A private, local-first AI study assistant for Windows that runs on my own laptop. Its browser dashboard has chat and study modes, a task and reminder tracker, approved apps and websites that open in one click, and a system health panel. It can run a small language model locally through Ollama. Actions that modify files or repositories need my approval, and conversations and notes are stored locally in SQLite.",
    tags: ["Python", "Flask", "SQLite", "Ollama", "HTML", "CSS", "JavaScript"],
    category: "Python",
    moreLinks: [{ href: "#geni-ai-screenshots", text: "See the screenshots" }],
    note: "Personal project · Source code is currently private",
    stage: "#0f0f10",
    lead: {
      src: "images/projects/geni-ai/geni-ai-dashboard.webp",
      width: 1912,
      height: 862,
      alt: "GENI AI study desk. A status bar shows the local model qwen2.5:1.5b, the microphone closed, the network set to local only and protections on, next to an Emergency Stop button. Below are quick actions such as Plan my day and Check conflicts, study modes such as Explain, Debug, DSA and LeetCode and Quiz me, and a settings panel for choosing a local Ollama model.",
      caption: "Study desk with quick actions, study modes and local model settings",
    },
    gallery: [
      {
        src: "images/projects/geni-ai/geni-ai-tasks-summary.webp",
        width: 654,
        height: 520,
        alt: "GENI AI tasks dashboard with a progress bar, counts of tasks due today, pending, overdue, upcoming and done, and a quick-add field that accepts natural language.",
        caption: "Tasks dashboard with today's progress",
      },
      {
        src: "images/projects/geni-ai/geni-ai-task-filters.webp",
        width: 642,
        height: 543,
        alt: "GENI AI task list with filters for today, pending, overdue, upcoming and done, a search field, priority and due-date sorting, and a summary of deadlines in the next seven days.",
        caption: "Task filters and a weekly summary",
      },
      {
        src: "images/projects/geni-ai/geni-ai-approved-apps.webp",
        width: 660,
        height: 540,
        alt: "GENI AI lists of approved applications, such as VS Code, Notepad, Calculator, Explorer, CMD and PowerShell, and approved websites, such as GitHub, LeetCode and Python Docs.",
        caption: "Approved apps and websites that open in one click",
      },
      {
        src: "images/projects/geni-ai/geni-ai-system-health.webp",
        width: 634,
        height: 418,
        alt: "GENI AI system health panel showing battery level, memory use and free space on drives C and D.",
        caption: "System health: battery, memory and free disk space",
      },
    ],
  },
  {
    id: "scamshield-ai",
    title: "ScamShield AI",
    kind: "AI · Security",
    stats: [{ value: "0–100", label: "trust score for every link or message" }],
    description:
      "A real-time checker for ad links, ad text and SMS messages. It looks for phishing, brand impersonation and fake urgency, gives a trust score from 0 to 100 and drafts a cyber cell complaint.",
    tags: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Anakin Wire & Search API"],
    category: "Python",
    // The Railway demo was offline on 4 Dec 2026, so there is no live link.
    github: `${GITHUB}/Scamshield_AI`,
    lead: {
      src: "images/projects/scamshield-ai/scamshield-scam-message.webp",
      small: "images/projects/scamshield-ai/scamshield-scam-message-720.webp",
      width: 1440,
      height: 900,
      alt: "ScamShield AI result for a message that says an account is blocked and must be verified within 24 hours: safety score 20, high threat, with the reasons listed, such as a hidden link destination, fake urgency and scam phrases.",
      caption: "A scam message scores 20 out of 100, with the reasons",
    },
    gallery: [
      {
        src: "images/projects/scamshield-ai/scamshield-complaint-draft.webp",
        small: "images/projects/scamshield-ai/scamshield-complaint-draft-720.webp",
        width: 1440,
        height: 900,
        alt: "ScamShield AI showing a complaint to the Cyber Crime Cell, written from the scan result, with a Copy Complaint Draft button.",
        caption: "The complaint it drafts for the cyber cell",
      },
      {
        src: "images/projects/scamshield-ai/scamshield-suspicious-link.webp",
        small: "images/projects/scamshield-ai/scamshield-suspicious-link-720.webp",
        width: 1440,
        height: 900,
        alt: "ScamShield AI in its light theme, checking a link that uses an IP address and no HTTPS: safety score 50, proceed with caution.",
        caption: "A suspicious link, in the light theme",
      },
      {
        src: "images/projects/scamshield-ai/scamshield-mobile.webp",
        width: 780,
        height: 1688,
        alt: "ScamShield AI result on a phone screen.",
        caption: "The result on a phone",
        phone: true,
      },
    ],
  },
  {
    id: "buy-or-wait",
    title: "Buy or Wait?",
    kind: "Hackathon · HackerRank Orchestrate",
    panel: "balance",
    stats: [
      { value: "90", label: "day cash-flow forecast" },
      { value: "Bronze", label: "Rank 272 of 3,062" },
    ],
    description:
      "An AI financial decision agent built for HackerRank Orchestrate, September 2026. It decides whether a user can afford a purchase and how to pay: the language model only classifies messages and images, and plain Python rebuilds the balances and forecasts the next 90 days.",
    tags: ["Python", "Language model API"],
    category: "Python",
    github: `${GITHUB}/Hackerrank-Orchestrate-sept26-Buy-Or-Wait-`,
  },
  {
    id: "axon-ai",
    title: "Axon AI landing page",
    kind: "Frontend · Frontend Battle 2026",
    description:
      "A responsive landing page for an AI automation platform, built for Frontend Battle 2026 with reusable React components and multi-currency pricing.",
    tags: ["React", "Vite", "JavaScript", "HTML", "CSS"],
    category: "JavaScript",
    link: "https://frontend-battle-2026-axon-ai.vercel.app",
    github: `${GITHUB}/frontend-battle-2026-axon-ai`,
    lead: {
      src: "images/projects/axon-ai/axon-hero.webp",
      small: "images/projects/axon-ai/axon-hero-720.webp",
      width: 1440,
      height: 900,
      alt: "Axon AI landing page: the headline “Automate every workflow with AI precision” beside a dashboard preview, on a dark blue background with yellow accents.",
      caption: "First screen with the product preview",
    },
    gallery: [
      {
        src: "images/projects/axon-ai/axon-pricing-inr.webp",
        small: "images/projects/axon-ai/axon-pricing-inr-720.webp",
        width: 1440,
        height: 900,
        alt: "Axon AI pricing section in Indian rupees, with three plans, a monthly or annual switch and a currency menu.",
        caption: "Pricing that switches currency and billing period",
      },
      {
        src: "images/projects/axon-ai/axon-features.webp",
        small: "images/projects/axon-ai/axon-features-720.webp",
        width: 1440,
        height: 900,
        alt: "Axon AI features section, a grid of cards in different sizes.",
        caption: "Features in a bento grid",
      },
      {
        src: "images/projects/axon-ai/axon-mobile.webp",
        width: 780,
        height: 1688,
        alt: "Axon AI pricing plans stacked on a phone screen.",
        caption: "The plans on a phone",
        phone: true,
      },
    ],
  },
  {
    id: "portfolio",
    title: "This portfolio",
    kind: "Frontend · SkillMe",
    description:
      "My SkillMe internship portfolio, built in four weekly tasks and still in plain HTML, CSS and JavaScript, without a framework.",
    steps: [
      ["Week 1", "Semantic HTML page, styled with CSS"],
      ["Week 2", "Responsive layout, project cards and filters from JavaScript data"],
      ["Week 3", "Live GitHub repos through the API, light and dark themes"],
      ["Week 4", "Validated contact form, accessibility, a terminal and a role check"],
    ],
    tags: ["HTML", "CSS", "JavaScript"],
    category: "JavaScript",
    github: `${GITHUB}/skillme-portfolio`,
    lead: {
      src: "images/projects/portfolio/portfolio-first-screen-dark.webp",
      small: "images/projects/portfolio/portfolio-first-screen-dark-720.webp",
      width: 1440,
      height: 900,
      alt: "The first screen of this portfolio in the dark theme, with my name on the left and the 3D desk, its lamp on, on the right.",
      caption: "The first screen, with the lamp on",
    },
    gallery: [
      {
        src: "images/projects/portfolio/portfolio-first-screen-light.webp",
        small: "images/projects/portfolio/portfolio-first-screen-light-720.webp",
        width: 1440,
        height: 900,
        alt: "The first screen of this portfolio in the light theme, with my name on the left and the 3D desk on the right.",
        caption: "The first screen in the light theme",
      },
    ],
  },
  {
    id: "dsa",
    title: "DSA Journey",
    kind: "Practice · Ongoing",
    panel: "solution",
    description:
      "An ongoing record of my Data Structures and Algorithms practice. I solve LeetCode and HackerRank problems in Java and keep public GitHub repositories of my solutions and C++ practice programs.",
    tags: ["Java", "C++"],
    stat: { value: LEETCODE_SOLVED, label: "problems solved on LeetCode" },
    category: "Java",
    github: `${GITHUB}/LeetCodeProblems-Java`,
    githubText: "LeetCode solutions in Java",
    moreLinks: [
      { href: `${GITHUB}/HackerRank_Java_Problems`, text: "HackerRank solutions in Java" },
      { href: `${GITHUB}/CPP-Practice-Program`, text: "C++ practice programs" },
    ],
  },
];


/* =========================================================
   3. RENDERING
   Cards are built with template literals. Every value from the
   data passes through escapeHTML() or safeUrl() first, so a
   quote or a "<" in a description can never break the page or
   inject markup.
   ========================================================= */

const projectList = document.querySelector("#project-list");

function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Allows https links, in-page anchors and files on this site;
// anything else (javascript:, data:, //other-site …) becomes a harmless "#".
function safeUrl(value) {
  const url = String(value ?? "").trim();
  if (/^https:\/\//i.test(url) || /^#[\w-]+$/.test(url) || /^(?!\/\/)[\w./-]+$/.test(url)) {
    return escapeHTML(url);
  }
  return "#";
}

function isExternal(url) {
  return /^https:\/\//i.test(String(url));
}

// One link. External links open in a new tab and say so to
// screen readers; `context` (or `hidden`) names the project in
// that hidden text, so "GitHub" alone still says whose code it is.
function linkHTML({ href, text, className, context, hidden: label = ` of ${context}` }) {
  const external = isExternal(href);
  const hidden = external ? `${label} (opens in a new tab)` : label;
  const target = external ? ' target="_blank" rel="noopener noreferrer"' : "";
  return `<a class="${className}" href="${safeUrl(href)}"${target}>${escapeHTML(text)}<span class="visually-hidden">${escapeHTML(hidden)}</span></a>`;
}

function linksHTML(project) {
  const links = [];

  // The case study, on the card (cinema.js opens it): the filled button.
  if (project.caseLink) {
    links.push(`<a class="project-card__link project-card__link--case" href="#case-${escapeHTML(project.id)}" data-case-open>Case study<span class="visually-hidden">: ${escapeHTML(project.title)}</span></a>`);
  }

  // The live demo, when there is one.
  if (project.link) {
    links.push(linkHTML({
      href: project.link,
      text: "Live demo",
      className: "project-card__link project-card__link--live",
      context: project.title,
    }));
  }

  // The source code on GitHub: the outlined button.
  if (project.github) {
    links.push(linkHTML({
      href: project.github,
      text: project.githubText || "GitHub",
      className: "project-card__link project-card__link--code",
      hidden: project.githubText ? ` of ${project.title}` : `: ${project.title} source code`,
    }));
  }

  for (const extra of project.moreLinks ?? []) {
    links.push(linkHTML({
      href: extra.href,
      text: extra.text,
      className: "project-card__link project-card__link--code",
      context: project.title,
    }));
  }

  if (!links.length) return "";
  return `<ul class="project-card__links">${links.map((link) => `<li class="project-card__links-item">${link}</li>`).join("")}</ul>`;
}

// An image can offer a smaller copy (`small`, 720px wide) next to the
// full one; with `sizes` the browser picks the copy that fits, so
// phones and gallery thumbnails download about a third of the bytes.
function imageHTML(image, className, sizes) {
  const width = Number(image.width) || "";
  const srcset = image.small && width && sizes
    ? ` srcset="${safeUrl(image.small)} 720w, ${safeUrl(image.src)} ${width}w" sizes="${escapeHTML(sizes)}"`
    : "";
  return `<img class="${className}" src="${safeUrl(image.src)}"${srcset} width="${width}" height="${Number(image.height) || ""}" loading="lazy" decoding="async" alt="${escapeHTML(image.alt)}">`;
}

// Every screenshot of a project in one viewer: the large picture,
// then a row of thumbnails. A thumbnail puts its screenshot on the
// stage; the stage opens the case study and the small button on it the
// screenshot in full size. Only the chosen thumbnail is a Tab stop; the
// arrow keys move between them.
function shotsOf(project) {
  return [project.lead, ...(project.gallery ?? [])].filter(Boolean);
}

function viewerHTML(project) {
  const shots = shotsOf(project);
  const first = shots[0];
  const id = escapeHTML(project.id);
  const title = escapeHTML(project.title);
  const many = shots.length > 1;
  const thumbs = shots.map((shot, index) => `
      <li><button class="viewer__thumb" type="button" data-viewer-index="${index}" aria-pressed="${index === 0}" tabindex="${index === 0 ? 0 : -1}" aria-label="Screenshot ${index + 1} of ${shots.length}: ${escapeHTML(shot.caption)}">
        <img src="${safeUrl(shot.small || shot.src)}" width="${Number(shot.width) || ""}" height="${Number(shot.height) || ""}" alt="" loading="lazy" decoding="async">
      </button></li>`).join("");

  return `
    <figure class="case__shot viewer" id="${id}-screenshots" data-viewer="${id}">
      <div class="case__browser"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>${many ? `<span class="viewer__count" aria-hidden="true">1 / ${shots.length}</span>` : ""}</div>
      <div class="viewer__screen">
        <button class="viewer__stage" type="button"${project.stage ? ` style="background: ${escapeHTML(project.stage)}"` : ""} data-case-open aria-label="Open the ${title} case study">
          ${imageHTML(first, "project-card__lead-image viewer__image", "(min-width: 64rem) 560px, 92vw")}
          <span class="viewer__hint" aria-hidden="true">Open case study</span>
        </button>
        <button class="viewer__zoom" type="button" data-viewer-open aria-label="Open the ${title} screenshot full size"><svg class="icon" aria-hidden="true"><use href="#i-expand"/></svg></button>
      </div>
      <figcaption class="project-card__lead-caption viewer__caption" aria-live="polite">${escapeHTML(first.caption)}</figcaption>
      ${many ? `
      <div class="viewer__rail">
        <button class="viewer__nav viewer__nav--prev" type="button" data-viewer-step="-1" aria-label="Previous ${title} screenshot"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
        <ul class="viewer__thumbs" aria-label="${title} screenshots">${thumbs}</ul>
        <button class="viewer__nav" type="button" data-viewer-step="1" aria-label="Next ${title} screenshot"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
      </div>` : ""}
    </figure>`;
}

// Two projects have no screen of their own, so they show real output.
//
// Buy or Wait: request 44 of the contest's data, run through my code.
// The balance for each of the 91 days if nothing is bought, in rupees;
// a course fee of 95,800 is wanted and 82,900 must always stay.
const BALANCE = [
  162290, 154377, 154377, 145617, 145617, 145617, 131417, 126587, 122392, 122392, 122392, 237392, 237392,
  237392, 228362, 228362, 228362, 228362, 225526, 225526, 223372, 218439, 218439, 218439, 216473, 180928,
  180928, 180928, 180928, 173015, 173015, 164255, 164255, 164255, 150055, 150055, 145861, 145861, 145861,
  260861, 260861, 260861, 251830, 251830, 251830, 251830, 248995, 248995, 246840, 241907, 241907, 241907,
  241907, 239942, 239942, 239942, 204397, 204397, 204397, 204397, 196484, 196484, 187724, 187724, 187724,
  173524, 173524, 169329, 169329, 169329, 284329, 284329, 284329, 275299, 275299, 275299, 275299, 272463,
  272463, 270309, 265376, 265376, 265376, 265376, 263410, 263410, 227865, 227865, 227865, 227865, 219952,
];
const FEE = 95800;
const FLOOR = 82900;
const PAY_DAY = 70; // 15 April 2025, the answer of the program

// A step line over the 91 days; `from` is the day the fee is paid.
function balancePath(from) {
  const y = (value) => 200 - (value / 300000) * 200;
  return BALANCE.map((value, day) => {
    const top = y(day >= from ? value - FEE : value).toFixed(1);
    const x = ((day / 90) * 600).toFixed(1);
    return day ? `H${x}V${top}` : `M0 ${top}`;
  }).join("");
}

// The code is from my repository: Hard/First Missing Positive.java.
const SOLUTION = `int i = 0;
while (i < n) {
  int correctIndex = nums[i] - 1;
  if (nums[i] > 0 && nums[i] <= n &&
      nums[i] != nums[correctIndex]) {
    int temp = nums[i];
    nums[i] = nums[correctIndex];
    nums[correctIndex] = temp;
  } else {
    i++;
  }
}`;
// What it does to 3, 4, -1, 1: the row after each swap, and the two
// places that changed.
const STEPS = [
  { row: [3, 4, -1, 1], moved: [] },
  { row: [-1, 4, 3, 1], moved: [0, 2] },
  { row: [-1, 1, 3, 4], moved: [1, 3] },
  { row: [1, -1, 3, 4], moved: [0, 1] },
];
// Java files in the repository, counted on 27 December 2026.
const SOLVED = [["Easy", 318], ["Medium", 269], ["Hard", 62]];

function javaHTML(code) {
  return escapeHTML(code)
    .replace(/\b(int|while|if|else)\b/g, "<b>$1</b>")
    .replace(/\b(\d+)\b/g, "<i>$1</i>");
}

const PANELS = {
  balance: {
    bar: "request_44",
    caption: "A real run of my code on the contest data: one of 250 requests",
    html: () => `
      <p class="sheet__ask">A course fee of &#8377;95,800. Pay today, or wait?</p>
      <div class="sheet__chart" role="img" aria-label="Forecast of the bank balance for 90 days. Paying today takes it down to 26,592 rupees, below the 82,900 that must stay. Paying on 15 April keeps it above that line.">
        <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
          <path class="sheet__floor" d="M0 ${200 - (FLOOR / 300000) * 200}H600"/>
          <g class="sheet__lines">
            <path class="sheet__line sheet__line--now" d="${balancePath(0)}"/>
            <path class="sheet__line" d="${balancePath(PAY_DAY)}"/>
          </g>
        </svg>
        <span class="sheet__tag sheet__tag--wait">Wait</span>
        <span class="sheet__tag sheet__tag--now">Pay today</span>
        <span class="sheet__tag sheet__tag--floor">&#8377;82,900 must stay</span>
      </div>
      <p class="sheet__days"><span>4 Feb</span><span>15 Apr: pay</span><span>5 May</span></p>
      <p class="sheet__answer"><strong>Wait until 15 April</strong> Paying today leaves only &#8377;26,592 ten days later.</p>`,
  },
  solution: {
    bar: "First Missing Positive.java",
    caption: "LeetCode 41, Hard: my solution, and what it does to one row of numbers",
    html: () => `
      <pre class="sheet__code"><code>${javaHTML(SOLUTION)}</code></pre>
      <div class="sheet__split">
        <div>
          <p class="visually-hidden">The numbers 3, 4, -1, 1 become 1, -1, 3, 4 after three swaps, so the first missing positive number is 2.</p>
          <div class="sheet__steps" aria-hidden="true">${STEPS.map(({ row, moved }) => row.map((value, place) => `<span${moved.includes(place) ? ' class="is-moved"' : ""}>${String(value).replace("-", "&minus;")}</span>`).join("")).join("")}</div>
          <p class="sheet__note">2 is missing</p>
        </div>
        <dl class="sheet__solved">${SOLVED.map(([level, count]) => `
          <div style="--share: ${(count / SOLVED[0][1]).toFixed(3)}"><dt>${level}</dt><dd>${count}</dd></div>`).join("")}
        </dl>
      </div>`,
  },
};

function panelHTML({ bar, caption, html }) {
  return `
    <figure class="case__shot sheet">
      <div class="case__browser"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><span class="viewer__count">${escapeHTML(bar)}</span></div>
      <div class="sheet__body">${html()}</div>
      <figcaption class="project-card__lead-caption">${escapeHTML(caption)}</figcaption>
    </figure>`;
}

function visualHTML(project) {
  if (project.lead) return viewerHTML(project);
  const panel = PANELS[project.panel];
  return panel ? panelHTML(panel) : "";
}

function statsHTML(project) {
  const stats = [...(project.stats ?? []), ...(project.stat ? [project.stat] : [])];
  if (!stats.length) return "";
  return `<dl class="case__stats">${stats.slice(0, 3).map((stat) => `
    <div><dt class="visually-hidden">${escapeHTML(stat.label)}</dt><dd class="case__stat-value">${escapeHTML(stat.value)}</dd><dd class="case__stat-label" aria-hidden="true">${escapeHTML(stat.label)}</dd></div>`).join("")}</dl>`;
}

// One case row: a visual on one side, the story on the other
// (rows alternate sides on wide screens).
function projectCardHTML(project, index) {
  const id = `project-${escapeHTML(project.id)}`;
  const tags = project.tags ?? [];
  const number = String(index + 1).padStart(2, "0");

  return `
    <article class="project-card case" id="${id}" aria-labelledby="${id}-title">
      ${visualHTML(project)}
      <div class="case__body">
        <p class="case__meta"><span>${number}</span> ${escapeHTML(project.kind ?? "")}</p>
        <h3 class="project-card__title case__title" id="${id}-title">${escapeHTML(project.title)}</h3>
        <p class="project-card__description case__desc">${escapeHTML(project.description)}</p>
        ${statsHTML(project)}
        ${project.steps ? `<ol class="case__steps">${project.steps.map(([when, what]) => `<li><span>${escapeHTML(when)}</span> ${escapeHTML(what)}</li>`).join("")}</ol>` : ""}
        ${tags.length ? `
          <h4 class="visually-hidden">Technologies</h4>
          <ul class="project-card__tech-list">${tags.map((tag) => `<li class="project-card__tech">${escapeHTML(tag)}</li>`).join("")}</ul>` : ""}
        ${linksHTML({ ...project, caseLink: true })}
        ${project.note ? `<p class="project-card__note">${escapeHTML(project.note)}</p>` : ""}
      </div>
    </article>`;
}

// Clears the list, then builds one card per project. An empty
// list shows a message with a way back to every project.
function renderProjects(list) {
  if (!projectList) return;

  projectList.innerHTML = "";

  const valid = list.filter((project) => project && project.title && project.id);

  if (!valid.length) {
    projectList.innerHTML = `
      <div class="projects__empty">
        <p class="projects__empty-text">No projects match this filter yet.</p>
        <button class="project-card__link project-card__link--code" type="button" data-filter="All">Show all projects</button>
      </div>`;
    return;
  }

  projectList.innerHTML = valid.map(projectCardHTML).join("");

  // motion.js listens for this to bring the new rows in.
  document.dispatchEvent(new CustomEvent("projects:rendered"));
}

// The viewer: choosing a screenshot, stepping through them, and the
// full-size view (one <dialog>, shared by every project).
const projectById = (id) => projects.find((project) => project.id === id);
let lightbox = null;
let lightboxAt = { id: "", index: 0, opener: null };

function viewerIndex(viewer) {
  return Number(viewer.querySelector('.viewer__thumb[aria-pressed="true"]')?.dataset.viewerIndex || 0);
}

function showShot(viewer, index, { focus = false } = {}) {
  const shots = shotsOf(projectById(viewer.dataset.viewer) ?? {});
  if (!shots.length) return;
  const at = (index + shots.length) % shots.length;
  const shot = shots[at];
  const stage = viewer.querySelector(".viewer__stage");
  const image = viewer.querySelector(".viewer__image");

  viewer.querySelectorAll(".viewer__thumb").forEach((thumb, i) => {
    thumb.setAttribute("aria-pressed", String(i === at));
    thumb.tabIndex = i === at ? 0 : -1;
  });
  const thumb = viewer.querySelector(`[data-viewer-index="${at}"]`);
  if (focus) thumb?.focus({ preventScroll: true });
  const row = viewer.querySelector(".viewer__thumbs");
  if (row && thumb) row.scrollTo({ left: thumb.parentElement.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2, behavior: "smooth" });
  const count = viewer.querySelector(".viewer__count");
  if (count) count.textContent = `${at + 1} / ${shots.length}`;
  viewer.querySelector(".viewer__caption").textContent = shot.caption;

  // The new picture is decoded first, so the stage never flashes empty.
  stage.classList.add("is-loading");
  const next = new Image();
  if (shot.small) { next.srcset = `${shot.small} 720w, ${shot.src} ${shot.width}w`; next.sizes = image.sizes; }
  next.src = shot.src;
  next.decode().catch(() => {}).finally(() => {
    if (viewerIndex(viewer) !== at) return;
    if (shot.small) { image.srcset = next.srcset; } else { image.removeAttribute("srcset"); }
    image.src = shot.src;
    image.width = shot.width;
    image.height = shot.height;
    image.alt = shot.alt;
    stage.classList.remove("is-loading");
  });
}

function lightboxShow() {
  const shots = shotsOf(projectById(lightboxAt.id) ?? {});
  const shot = shots[lightboxAt.index];
  if (!shot || !lightbox) return;
  const image = lightbox.querySelector(".lightbox__image");
  image.src = shot.src;
  image.width = shot.width;
  image.height = shot.height;
  image.alt = shot.alt;
  lightbox.querySelector(".lightbox__caption").textContent = shot.caption;
  lightbox.querySelector(".lightbox__count").textContent = `${lightboxAt.index + 1} / ${shots.length}`;
  lightbox.querySelectorAll("[data-lightbox-step]").forEach((button) => { button.hidden = shots.length < 2; });
}

function lightboxStep(step) {
  const shots = shotsOf(projectById(lightboxAt.id) ?? {});
  lightboxAt.index = (lightboxAt.index + step + shots.length) % shots.length;
  lightboxShow();
  if (lightboxAt.viewer) showShot(lightboxAt.viewer, lightboxAt.index);
}

// `id` and `index` say which screenshot; `opener` gets the focus back;
// `viewer` (on a card) follows along. The case studies use it too.
function openLightbox({ id, index, opener, viewer = null }) {
  if (!lightbox) {
    lightbox = document.createElement("dialog");
    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-label", "Screenshot, full size");
    lightbox.innerHTML = `
      <figure class="lightbox__figure">
        <img class="lightbox__image" src="" alt="">
        <figcaption class="lightbox__bar">
          <span class="lightbox__caption"></span>
          <span class="lightbox__count"></span>
          <button class="viewer__nav viewer__nav--prev" type="button" data-lightbox-step="-1" aria-label="Previous screenshot"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
          <button class="viewer__nav" type="button" data-lightbox-step="1" aria-label="Next screenshot"><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>
          <button class="viewer__nav" type="button" data-lightbox-close aria-label="Close" autofocus><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button>
        </figcaption>
      </figure>`;
    document.body.append(lightbox);
    lightbox.addEventListener("click", (event) => {
      const step = event.target.closest("[data-lightbox-step]");
      if (step) lightboxStep(Number(step.dataset.lightboxStep));
      else if (event.target.closest("[data-lightbox-close]") || event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") lightboxStep(1);
      else if (event.key === "ArrowLeft") lightboxStep(-1);
    });
    lightbox.addEventListener("close", () => {
      lightboxAt.opener?.focus({ preventScroll: true });
    });
  }
  lightboxAt = { id, index, opener, viewer };
  lightboxShow();
  lightbox.showModal();
}

projectList?.addEventListener("click", (event) => {
  const viewer = event.target.closest("[data-viewer]");
  if (!viewer) return;
  const thumb = event.target.closest("[data-viewer-index]");
  const step = event.target.closest("[data-viewer-step]");
  if (thumb) showShot(viewer, Number(thumb.dataset.viewerIndex));
  else if (step) showShot(viewer, viewerIndex(viewer) + Number(step.dataset.viewerStep));
  else if (event.target.closest("[data-viewer-open]")) {
    openLightbox({ id: viewer.dataset.viewer, index: viewerIndex(viewer), opener: event.target.closest("[data-viewer-open]"), viewer });
  }
});

projectList?.addEventListener("keydown", (event) => {
  const thumb = event.target.closest?.(".viewer__thumb");
  if (!thumb) return;
  const viewer = thumb.closest("[data-viewer]");
  const last = viewer.querySelectorAll(".viewer__thumb").length - 1;
  const moves = { ArrowRight: viewerIndex(viewer) + 1, ArrowLeft: viewerIndex(viewer) - 1, Home: 0, End: last };
  if (!(event.key in moves)) return;
  event.preventDefault();
  showShot(viewer, moves[event.key], { focus: true });
});


/* =========================================================
   4. FILTERS
   Each filter names one category; a project shows when its
   `category` matches, and "All" shows every project. Clicking
   a filter keeps only the matching projects with filter() and
   draws them again with renderProjects(). A filter with no
   projects shows a message instead of an empty space.
   ========================================================= */

const filters = [
  { label: "All", category: null },
  { label: "Java / Spring Boot", category: "Java" },
  { label: "JavaScript / Frontend", category: "JavaScript" },
  { label: "Python / AI", category: "Python" },
];

const filterBar = document.querySelector(".project-filters");
const filterList = document.querySelector("#project-filters");
const filterStatus = document.querySelector("#project-status");

let activeFilter = "All";

function projectsFor(filter) {
  if (!filter || !filter.category) return projects;
  return projects.filter((project) => project.category === filter.category);
}

function renderFilters() {
  if (!filterList) return;

  filterList.innerHTML = filters
    .map((filter) => `
      <li>
        <button class="project-filter" type="button" data-filter="${escapeHTML(filter.label)}" aria-pressed="${filter.label === activeFilter}">
          ${escapeHTML(filter.label)}
          <span class="project-filter__count" aria-hidden="true">${projectsFor(filter).length}</span>
        </button>
      </li>`)
    .join("");
}

function applyFilter(label) {
  const filter = filters.find((item) => item.label === label) ?? filters[0];
  activeFilter = filter.label;

  const matching = projectsFor(filter);
  renderProjects(matching);

  // The active filter is highlighted (class) and announced as
  // pressed (aria-pressed); every other filter loses both.
  filterList?.querySelectorAll(".project-filter").forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.setAttribute("aria-pressed", String(isActive));
    if (isActive) {
      button.classList.add("is-active");
    } else {
      button.classList.remove("is-active");
    }
  });

  if (filterStatus) {
    const noun = matching.length === 1 ? "project" : "projects";
    filterStatus.textContent = filter.category
      ? `Showing ${matching.length} of ${projects.length} projects: ${filter.label}`
      : `Showing all ${projects.length} ${noun}`;
  }
}

// One listener handles every filter button, including the
// "Show all projects" button in the empty state.
document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  applyFilter(button.dataset.filter);
});

renderFilters();
applyFilter("All");
if (filterBar) filterBar.hidden = false;


/* =========================================================
   5. THEME: DARK CALM TEAL OR LIGHT
   Dark is the default: the HTML ships with <body class="dark">,
   and the CSS colour variables for dark are set on body.dark
   (light ones on :root). An inline script right after <body>
   removes the class before the first paint when localStorage
   holds "light", so a returning visitor never sees a flash.
   The toggle switches the class and saves "dark" or "light".
   ========================================================= */

const THEME_KEY = "theme";
const THEME_COLORS = { dark: "#080B10", light: "#F6F8FA" };
const themeToggle = document.querySelector("[data-theme-toggle]");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null; // storage blocked: stay on the default
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage blocked: the choice lasts until the page closes.
  }
}

function applyTheme(theme) {
  const isDark = theme !== "light";
  document.body.classList.toggle("dark", isDark);
  themeToggle?.setAttribute("aria-pressed", String(!isDark));
  themeColorMeta?.setAttribute("content", isDark ? THEME_COLORS.dark : THEME_COLORS.light);
}

// Apply the saved theme on load (the inline script already did,
// this keeps the button state in step).
applyTheme(readSavedTheme() === "light" ? "light" : "dark");

themeToggle?.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  saveTheme(next);
});

// Another tab changed the theme: follow it.
window.addEventListener("storage", (event) => {
  if (event.key === THEME_KEY) applyTheme(event.newValue === "light" ? "light" : "dark");
});


/* =========================================================
   6. GITHUB REPOS
   loadRepos() fetches my public repositories from the GitHub
   REST API with fetch and async/await, checks response.ok and
   reads the JSON. Then:
     - the profile README repository and forks are left out;
     - my eight most important ones come first (KEY_REPOS), the
       others follow by stars, then by last update;
     - those eight are shown, with a button for the rest;
     - a language filter is built from the unique languages.
   While loading, "Loading..." is shown; if the request fails,
   a readable message with a "Try again" button replaces it.
   Every value from the API goes through escapeHTML() or
   safeUrl() before it reaches the page.
   GitHub allows about 60 requests an hour per visitor without
   a token, which is plenty for one request per page view.
   ========================================================= */

const GITHUB_USER = "Shubham-Bhavar";
const REPOS_URL = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`;
const REPOS_PAGE = `https://github.com/${GITHUB_USER}?tab=repositories`;
const REPOS_TIMEOUT = 10000;
const NO_LANGUAGE = "Other";
const KEY_REPOS = [
  "GiftGenius-AI-Powered-Gift-Website-for-All-",
  "veritas-ai",
  "Hackerrank-Orchestrate-sept26-Buy-Or-Wait-",
  "Scamshield_AI",
  "frontend-battle-2026-axon-ai",
  "SpringAndSpringBoot-Projects",
  "LeetCodeProblems-Java",
  "MySql_PracticalsAndSolutions",
];
const REPOS_SHOWN = 8;

const repoSection = document.querySelector("#repos");
const repoList = document.querySelector("#repo-list");
const repoStatus = document.querySelector("#repo-status");
const repoBar = document.querySelector(".repos__bar");
const repoLanguage = document.querySelector("#repo-language");
const repoCount = document.querySelector("#repo-count");

let allRepos = [];
let repoFilter = "all";
let reposOpen = false; // the rest is shown too

const repoDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

// A failed request, with what kind of failure it was.
class RepoError extends Error {
  constructor(kind, detail = {}) {
    super(kind);
    this.kind = kind; // "rate", "http", "network", "timeout" or "data"
    this.detail = detail;
  }
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function setRepoStatus(html) {
  if (repoStatus) repoStatus.innerHTML = html;
}

function repoCardHTML(repo) {
  const name = escapeHTML(repo.name);
  const description = repo.description
    ? `<p class="repo-card__desc">${escapeHTML(repo.description.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, ""))}</p>`
    : `<p class="repo-card__desc repo-card__desc--none">No description yet</p>`;
  const language = repo.language || NO_LANGUAGE;
  const updated = new Date(repo.updated_at);
  const hasDate = !Number.isNaN(updated.getTime());
  const stars = Number(repo.stargazers_count) || 0;

  return `
    <li class="repo-card">
      <h3 class="repo-card__name">
        <a class="repo-card__link" href="${safeUrl(repo.html_url)}" target="_blank" rel="noopener noreferrer">${name}<span class="visually-hidden"> (opens in a new tab)</span></a>
      </h3>
      <svg class="icon repo-card__out" aria-hidden="true"><use href="#i-out"/></svg>
      ${description}
      <dl class="repo-card__meta">
        <div class="repo-card__lang${repo.language ? "" : " repo-card__lang--none"}"><dt class="visually-hidden">Language</dt><dd>${escapeHTML(language)}</dd></div>
        <div><dt class="visually-hidden">Stars</dt><dd><svg class="icon" aria-hidden="true"><use href="#i-star"/></svg>${stars}<span class="visually-hidden"> ${stars === 1 ? "star" : "stars"}</span></dd></div>
        ${hasDate ? `<div><dt class="visually-hidden">Last updated</dt><dd>Updated <time datetime="${escapeHTML(repo.updated_at)}">${repoDate.format(updated)}</time></dd></div>` : ""}
      </dl>
    </li>`;
}

function keyRank(repo) {
  const place = KEY_REPOS.indexOf(repo.name);
  return place < 0 ? KEY_REPOS.length : place;
}

function reposForFilter() {
  if (repoFilter === "all") return allRepos;
  return allRepos.filter((repo) => (repo.language || NO_LANGUAGE) === repoFilter);
}

// Builds the language dropdown from the unique language values.
function renderLanguageFilter() {
  if (!repoLanguage) return;
  const counts = new Map();
  allRepos.forEach((repo) => {
    const language = repo.language || NO_LANGUAGE;
    counts.set(language, (counts.get(language) || 0) + 1);
  });
  const languages = [...counts.keys()].sort((a, b) => {
    if (a === NO_LANGUAGE) return 1;
    if (b === NO_LANGUAGE) return -1;
    return counts.get(b) - counts.get(a) || a.localeCompare(b);
  });
  repoLanguage.innerHTML = [
    `<option value="all">All languages (${allRepos.length})</option>`,
    ...languages.map((language) => `<option value="${escapeHTML(language)}">${escapeHTML(language)} (${counts.get(language)})</option>`),
  ].join("");
  repoLanguage.value = repoFilter;
}

function renderRepos() {
  if (!repoList) return;
  const matching = reposForFilter();

  const rest = matching.length - REPOS_SHOWN;
  const shown = reposOpen ? matching : matching.slice(0, REPOS_SHOWN);

  repoList.innerHTML = shown.map(repoCardHTML).join("") + (rest > 0 ? repoMoreHTML(rest) : "");
  repoList.setAttribute("aria-busy", "false");

  if (repoCount) {
    const of = plural(allRepos.length, "repository", "repositories");
    repoCount.textContent = repoFilter === "all"
      ? (shown.length < matching.length ? `My ${shown.length} main repositories of ${matching.length}` : `Showing all ${of}`)
      : `Showing ${shown.length} of ${of} in ${repoFilter}`;
  }
}

// The last cell of the grid: opens the rest, or closes it again.
function repoMoreHTML(rest) {
  return `
    <li class="repo-more${reposOpen ? " repo-more--open" : ""}">
      <button class="repo-more__button" type="button" aria-expanded="${reposOpen}" data-repos-more>
        ${reposOpen ? "Show fewer repos" : `<strong>+${rest}</strong> More repos`}
      </button>
    </li>`;
}

function toggleRepos() {
  reposOpen = !reposOpen;
  renderRepos();
  // Focus goes to the first new repository, or back to the button.
  const next = reposOpen
    ? repoList.querySelectorAll(".repo-card__link")[REPOS_SHOWN]
    : repoList.querySelector("[data-repos-more]");
  next?.focus({ preventScroll: reposOpen });
}

// The list saved every day by tools/sync-profile-data.mjs, for when the
// API cannot be reached. Null if that fails too.
async function savedRepos() {
  try {
    const response = await fetch("data/repos.json");
    const data = response.ok ? await response.json() : null;
    return Array.isArray(data?.repos) && data.repos.length ? data : null;
  } catch {
    return null;
  }
}

function showRepoError(error, saved = null) {
  let title = "My repositories could not be loaded right now";
  let text = "The connection to GitHub failed. Check your connection and try again.";

  if (error.kind === "rate") {
    title = "GitHub's hourly limit has been reached";
    const reset = Number(error.detail.reset) * 1000;
    const when = reset ? ` after ${new Date(reset).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}` : " in a little while";
    text = `GitHub allows about 60 requests an hour from one network without signing in. Try again${when}.`;
  } else if (error.kind === "timeout") {
    text = "GitHub took too long to answer. Try again in a moment.";
  } else if (error.kind === "http") {
    text = `GitHub answered with an error (${escapeHTML(error.detail.status)}). Try again in a moment.`;
  } else if (error.kind === "data") {
    text = "GitHub sent something this page did not expect. Try again in a moment.";
  }

  const savedOn = saved ? new Date(saved.saved) : null;
  setRepoStatus(`
    <div class="repos__message${saved ? " repos__message--saved" : ""}">
      <p class="repos__message-title">${title}</p>
      <p>${text}${saved ? ` Below is the list saved on ${repoDate.format(savedOn)}.` : ""}</p>
      <p class="repos__actions">
        <button class="button button--ghost" type="button" data-repos-retry>Try again</button>
        <a class="text-link" href="${REPOS_PAGE}" target="_blank" rel="noopener noreferrer">See them on GitHub<span class="visually-hidden"> (opens in a new tab)</span><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
      </p>
    </div>`);
}

function showReposEmpty() {
  setRepoStatus(`
    <div class="repos__message">
      <p class="repos__message-title">No public repositories to show yet</p>
      <p>New work will appear here as soon as it is public on GitHub.</p>
      <a class="text-link" href="${REPOS_PAGE}" target="_blank" rel="noopener noreferrer">My GitHub profile<span class="visually-hidden"> (opens in a new tab)</span><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>
    </div>`);
}

// My own repositories (no forks, not the profile page), the main ones first.
function sortRepos(list) {
  return list
    .filter((repo) => repo && typeof repo.name === "string")
    .filter((repo) => !repo.fork && repo.name.toLowerCase() !== GITHUB_USER.toLowerCase())
    .sort((a, b) =>
      keyRank(a) - keyRank(b) ||
      (Number(b.stargazers_count) || 0) - (Number(a.stargazers_count) || 0) ||
      String(b.updated_at).localeCompare(String(a.updated_at)));
}

function showRepos() {
  repoFilter = "all";
  renderLanguageFilter();
  if (repoBar) repoBar.hidden = false;
  renderRepos();
}

async function loadRepos({ fromRetry = false } = {}) {
  if (!repoList || !repoStatus) return;

  // Loading state: the message is shown until the data arrives.
  setRepoStatus(`<p class="repos__loading">Loading...</p>`);
  repoList.innerHTML = "";
  repoList.setAttribute("aria-busy", "true");
  if (repoBar) repoBar.hidden = true;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REPOS_TIMEOUT);

  try {
    let response;
    try {
      response = await fetch(REPOS_URL, { signal: controller.signal });
    } catch (error) {
      throw new RepoError(error.name === "AbortError" ? "timeout" : "network");
    }

    if (!response.ok) {
      const limited = (response.status === 403 || response.status === 429) && response.headers.get("x-ratelimit-remaining") === "0";
      throw new RepoError(limited ? "rate" : "http", {
        status: response.status,
        reset: response.headers.get("x-ratelimit-reset"),
      });
    }

    let data;
    try {
      data = await response.json();
    } catch {
      throw new RepoError("data");
    }
    if (!Array.isArray(data)) throw new RepoError("data");

    allRepos = sortRepos(data);

    // Done loading: the message is removed.
    setRepoStatus("");

    if (!allRepos.length) {
      repoList.setAttribute("aria-busy", "false");
      showReposEmpty();
      return;
    }

    showRepos();
    if (fromRetry) repoList.querySelector(".repo-card__link")?.focus();
  } catch (error) {
    // Say what went wrong, and still show the list saved earlier.
    const saved = await savedRepos();
    if (saved) {
      allRepos = sortRepos(saved.repos);
      showRepos();
    }
    repoList.setAttribute("aria-busy", "false");
    showRepoError(error instanceof RepoError ? error : new RepoError("network"), saved);
    if (fromRetry) repoStatus.querySelector("[data-repos-retry]")?.focus();
  } finally {
    clearTimeout(timer);
  }
}

repoLanguage?.addEventListener("change", () => {
  repoFilter = repoLanguage.value;
  reposOpen = false;
  renderRepos();
});

repoSection?.addEventListener("click", (event) => {
  if (event.target.closest("[data-repos-retry]")) loadRepos({ fromRetry: true });
  if (event.target.closest("[data-repos-more]")) toggleRepos();
});

loadRepos();


/* =========================================================
   ID CARD
   The button turns the card over. Only the side that faces the
   visitor can be read or reached; the other one is inert.
   ========================================================= */
const idCard = document.querySelector("[data-idcard]");
const idFlip = document.querySelector("[data-idcard-flip]");
if (idCard && idFlip) {
  const [front, back] = idCard.querySelectorAll(".idcard__face");
  idFlip.hidden = false;
  idFlip.addEventListener("click", () => {
    const over = idCard.classList.toggle("is-over");
    front.inert = over;
    back.inert = !over;
    idFlip.querySelector("span").textContent = over ? "Turn it back" : "Turn the card over";
  });
}


/* =========================================================
   RESULTS BAND
   The list is copied once (hidden from screen readers) so the row
   can loop without a gap; with reduced motion it stays still.
   ========================================================= */
const marqueeList = document.querySelector(".marquee__list");
if (marqueeList && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const track = document.createElement("div");
  track.className = "marquee__track";
  const copy = marqueeList.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  copy.querySelectorAll("[data-sync]").forEach((element) => element.removeAttribute("data-sync"));
  marqueeList.replaceWith(track);
  track.append(marqueeList, copy);
}


/* =========================================================
   7. CONTACT FORM
   The browser's own bubbles are off (`novalidate`), so every
   message is ours: it sits beside its field, is tied to it with
   aria-describedby and says how to fix the problem. A field is
   checked on submit, and again as it is corrected. An invalid
   form is never reset.

   A static page cannot send email by itself. With a Formspree form
   ID in the form's data-formspree the message is posted there;
   without one the visitor sends it from their own email app, and
   the message on screen says so.
   ========================================================= */
const contactForm = document.querySelector("#contact-form");

const MESSAGE_MIN = 20;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const fieldChecks = {
  name: (value) => (value ? "" : "Enter your name."),
  email: (value) => {
    if (!value) return "Enter your email address, so I can reply.";
    return EMAIL_PATTERN.test(value) ? "" : "Enter a full email address, like name@example.com.";
  },
  message: (value) => {
    if (!value) return "Write a message.";
    const missing = MESSAGE_MIN - value.length;
    return missing > 0 ? `Write ${plural(missing, "more character", "more characters")}. The minimum is ${MESSAGE_MIN}.` : "";
  },
};

if (contactForm) {
  // The browser's own messages are only for a page without this script.
  contactForm.noValidate = true;
  const trap = contactForm.elements.namedItem("_gotcha");
  trap.disabled = false;
  const fields = Object.keys(fieldChecks).map((name) => contactForm.elements.namedItem(name));
  const messageHint = document.querySelector("#cf-message-hint");
  const submitButton = contactForm.querySelector("[data-cf-submit]");
  const formStatus = contactForm.querySelector("[data-cf-status]");

  // Shows or clears one field's error. Returns true when it is valid.
  const checkField = (field) => {
    const error = fieldChecks[field.name](field.value.trim());
    document.querySelector(`#${field.id}-error`).textContent = error;
    if (error) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !error;
  };

  const showCount = () => {
    const { length } = contactForm.elements.namedItem("message").value.trim();
    messageHint.textContent = length ? `${length} of at least ${MESSAGE_MIN} characters` : `At least ${MESSAGE_MIN} characters`;
  };

  const showStatus = (kind, text, link) => {
    formStatus.className = `contact-form__status is-${kind}`;
    formStatus.textContent = text;
    if (!link) return;
    const anchor = document.createElement("a");
    anchor.className = "button button--ghost";
    anchor.href = link.href;
    anchor.textContent = link.text;
    formStatus.append(anchor);
  };

  const mailLink = ({ name, email, message }) =>
    `mailto:shubhambhavar108@gmail.com?subject=${encodeURIComponent(`Message from ${name}, through your portfolio`)}`
    + `&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;

  const clearForm = () => {
    contactForm.reset();
    fields.forEach((field) => field.removeAttribute("aria-invalid"));
    showCount();
  };

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.name === "message") showCount();
      if (field.hasAttribute("aria-invalid")) checkField(field);
    });
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const invalid = fields.filter((field) => !checkField(field));
    if (invalid.length) {
      showStatus("error", invalid.length === 1 ? "One field needs a change." : `${invalid.length} fields need a change.`);
      invalid[0].focus();
      return;
    }

    const values = Object.fromEntries(fields.map((field) => [field.name, field.value.trim()]));
    const formId = contactForm.dataset.formspree;

    if (!formId) {
      showStatus("success", `Thanks, ${values.name}. Your message is ready. Open it in your email app to send it.`, { href: mailLink(values), text: "Open in email app" });
      clearForm();
      return;
    }

    submitButton.disabled = true;
    showStatus("busy", "Sending...");
    try {
      const response = await fetch(`https://formspree.io/f/${encodeURIComponent(formId)}`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(trap.value ? { ...values, _gotcha: trap.value } : values),
      });
      if (!response.ok) throw new Error(`Formspree answered ${response.status}`);
      showStatus("success", `Thanks, ${values.name}. Your message is sent. I will reply to ${values.email}.`);
      clearForm();
    } catch {
      // Nothing is lost: the form keeps its text and email still works.
      showStatus("error", "The message could not be sent. Your text is still here. Try again, or send it by email.", { href: mailLink(values), text: "Open in email app" });
    } finally {
      submitButton.disabled = false;
    }
  });
}
