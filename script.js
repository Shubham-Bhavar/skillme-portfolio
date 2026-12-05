/* =========================================================
   Shubham Bhavar — portfolio script

   1. Mobile navigation (the hamburger menu)
   2. Project data: the `projects` array
   3. Rendering: renderProjects() builds the cards
   4. Filters: re-render only the matching projects
   5. Card rows that swipe sideways on phones

   Loaded with `defer`, so the HTML is parsed before it runs.
   ========================================================= */

"use strict";


/* =========================================================
   1. MOBILE NAVIGATION
   Below 72rem the navigation hides behind a button. The button
   toggles an `open` class on the nav and keeps `aria-expanded`
   in step, so screen readers know whether the menu is open.
   The menu closes when a link is chosen, on Escape, on a tap
   outside the header, and when the screen grows to desktop.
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

  // A chosen link closes the menu; the page then scrolls to it.
  nav.addEventListener("click", (event) => {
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

  // A tap or click anywhere outside the header closes it.
  document.addEventListener("click", (event) => {
    if (isMenuOpen() && !header.contains(event.target)) {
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
   Each project has the four fields the cards need:
     title        the project name
     description  one or two plain sentences
     tags         technologies, shown on the card and used by
                  the filters
     link         the main link (live site, source code or an
                  in-page anchor)
   Optional fields add more to a card:
     id, linkText, live (true when `link` is a live website),
     source (repository), moreLinks, note, stat,
     lead (one large screenshot) and gallery (more screenshots).

   To add a project, add one more object to this array: a new
   card appears, and the filter counts update, with no HTML
   changes.
   ========================================================= */

const GITHUB = "https://github.com/Shubham-Bhavar";

const projects = [
  {
    id: "giftgenius",
    title: "GiftGenius",
    description:
      "A full-stack gift discovery website that helps users find suitable gifts based on occasions, recipients, budgets and categories.",
    tags: ["Java", "Spring Boot", "Spring Security", "Spring Data JPA", "MySQL", "React", "Vite", "JavaScript"],
    link: "https://giftgenius-sigma.vercel.app/",
    linkText: "Visit the live website",
    live: true,
    source: `${GITHUB}/GiftGenius-AI-Powered-Gift-Website-for-All-`,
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
    description:
      "A private, local-first AI study assistant for Windows that runs on my own laptop. Its browser dashboard has chat and study modes, a task and reminder tracker, approved apps and websites that open in one click, and a system health panel. It can run a small language model locally through Ollama. Actions that modify files or repositories need my approval, and conversations and notes are stored locally in SQLite.",
    tags: ["Python", "Flask", "SQLite", "Ollama", "HTML", "CSS", "JavaScript"],
    link: "#geni-ai-screenshots",
    linkText: "See the screenshots",
    note: "Personal project · Source code is currently private",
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
    description:
      "A real-time checker for ad links, ad text and SMS messages. It looks for phishing, brand impersonation and fake urgency, gives a trust score from 0 to 100 and drafts a cyber cell complaint.",
    tags: ["Python", "Flask", "HTML", "CSS", "JavaScript", "Anakin Wire & Search API"],
    // The Railway demo was offline on 4 Dec 2026, so the card links to the code.
    link: `${GITHUB}/Scamshield_AI`,
    linkText: "View the source code",
  },
  {
    id: "buy-or-wait",
    title: "Buy or Wait?",
    description:
      "An AI financial decision agent built for HackerRank Orchestrate, September 2026. It decides whether a user can afford a purchase and how to pay: the language model only classifies messages and images, and plain Python rebuilds the balances and forecasts the next 90 days.",
    tags: ["Python", "Language model API"],
    link: `${GITHUB}/Hackerrank-Orchestrate-sept26-Buy-Or-Wait-`,
    linkText: "View the source code",
  },
  {
    id: "axon-ai",
    title: "Axon AI landing page",
    description:
      "A responsive landing page for an AI automation platform, built for Frontend Battle 2026 with reusable React components and multi-currency pricing.",
    tags: ["React", "Vite", "JavaScript", "HTML", "CSS"],
    link: "https://frontend-battle-2026-axon-ai.vercel.app",
    linkText: "Visit the live website",
    live: true,
    source: `${GITHUB}/frontend-battle-2026-axon-ai`,
  },
  {
    id: "portfolio",
    title: "This portfolio",
    description:
      "My SkillMe internship portfolio. Week 1 built the page in semantic HTML and CSS; Week 2 added the phone menu and these project cards, rendered from a JavaScript array with filters.",
    tags: ["HTML", "CSS", "JavaScript"],
    link: `${GITHUB}/skillme-portfolio`,
    linkText: "View the source code",
  },
  {
    id: "dsa",
    title: "DSA Journey",
    description:
      "An ongoing record of my Data Structures and Algorithms practice. I solve LeetCode and HackerRank problems in Java and keep public GitHub repositories of my solutions and C++ practice programs.",
    tags: ["Java", "C++"],
    stat: { value: "734", label: "problems solved on LeetCode" },
    link: `${GITHUB}/LeetCodeProblems-Java`,
    linkText: "LeetCode solutions in Java",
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
// anything else (javascript:, data: …) becomes a harmless "#".
function safeUrl(value) {
  const url = String(value ?? "").trim();
  if (/^https:\/\//i.test(url) || /^#[\w-]+$/.test(url) || /^[\w./-]+$/.test(url)) {
    return escapeHTML(url);
  }
  return "#";
}

function isExternal(url) {
  return /^https:\/\//i.test(String(url));
}

// One link. External links open in a new tab and say so to
// screen readers; `context` names the project in that hidden text.
function linkHTML({ href, text, className, context }) {
  const external = isExternal(href);
  const hidden = external ? ` of ${context} (opens in a new tab)` : ` of ${context}`;
  const target = external ? ' target="_blank" rel="noopener noreferrer"' : "";
  return `<a class="${className}" href="${safeUrl(href)}"${target}>${escapeHTML(text)}<span class="visually-hidden">${escapeHTML(hidden)}</span></a>`;
}

function linksHTML(project) {
  const links = [];

  if (project.link) {
    links.push(linkHTML({
      href: project.link,
      text: project.linkText || "View the project",
      className: `project-card__link ${project.live ? "project-card__link--live" : "project-card__link--code"}`,
      context: project.title,
    }));
  }

  if (project.source) {
    links.push(linkHTML({
      href: project.source,
      text: "View the source code",
      className: "project-card__link project-card__link--code",
      context: project.title,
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

// The gallery folds into a <details> panel, so phones are not
// handed a long column of screenshots unless they ask for it.
function galleryHTML(project) {
  const images = project.gallery ?? [];
  if (!images.length) return "";

  const items = images.map((image) => `
    <li class="project-gallery__item${image.phone ? " project-gallery__item--phone" : ""}">
      <figure class="project-gallery__figure">
        ${imageHTML(image, "project-gallery__image", "(min-width: 64rem) 260px, (min-width: 40rem) 45vw, 90vw")}
        <figcaption class="project-gallery__caption">${escapeHTML(image.caption)}</figcaption>
      </figure>
    </li>`).join("");

  return `
    <details class="project-gallery project-gallery--${escapeHTML(project.id)}" id="${escapeHTML(project.id)}-screenshots">
      <summary class="project-gallery__toggle">
        <span class="project-gallery__title">${escapeHTML(project.title)} screenshots</span>
        <span class="project-gallery__count">${images.length} more</span>
      </summary>
      <ul class="project-gallery__grid">${items}</ul>
    </details>`;
}

function projectCardHTML(project) {
  const id = `project-${escapeHTML(project.id)}`;
  const tags = project.tags ?? [];
  const showcase = Boolean(project.lead);

  const intro = `
    <div class="project-card__intro">
      <h3 class="project-card__title" id="${id}-title">${escapeHTML(project.title)}</h3>
      <p class="project-card__description">${escapeHTML(project.description)}</p>
      ${tags.length ? `
        <h4 class="project-card__subtitle">Technologies</h4>
        <ul class="project-card__tech-list">${tags.map((tag) => `<li class="project-card__tech">${escapeHTML(tag)}</li>`).join("")}</ul>` : ""}
      ${project.stat ? `
        <p class="project-card__stat"><strong class="project-card__stat-value">${escapeHTML(project.stat.value)}</strong> <span class="project-card__stat-label">${escapeHTML(project.stat.label)}</span></p>` : ""}
      ${showcase ? linksHTML(project) : ""}
      ${project.note ? `<p class="project-card__note">${escapeHTML(project.note)}</p>` : ""}
    </div>`;

  if (showcase) {
    return `
      <article class="project-card project-card--showcase" id="${id}" aria-labelledby="${id}-title">
        <div class="project-card__head">
          ${intro}
          <figure class="project-card__lead">
            ${imageHTML(project.lead, "project-card__lead-image", "(min-width: 64rem) 600px, 90vw")}
            <figcaption class="project-card__lead-caption">${escapeHTML(project.lead.caption)}</figcaption>
          </figure>
        </div>
        ${galleryHTML(project)}
      </article>`;
  }

  // Compact cards keep their links at the bottom, so cards that
  // sit side by side line their buttons up.
  return `
    <article class="project-card project-card--compact" id="${id}" aria-labelledby="${id}-title">
      ${intro}
      ${linksHTML(project)}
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

  // reveal.js listens for this to bring the new cards in.
  document.dispatchEvent(new CustomEvent("projects:rendered"));
}

// In-page links to a gallery (GENI AI's "See the screenshots")
// open the folded panel they point at.
projectList?.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  const target = document.getElementById(link.getAttribute("href").slice(1));
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
  }
});


/* =========================================================
   4. FILTERS
   Each filter lists the tags it matches. A project shows when
   any of its tags is in that list; "All" shows every project.
   All, HTML/CSS and JavaScript are always shown; any other
   filter is only offered when at least one project matches it.
   ========================================================= */

const filters = [
  { label: "All", matches: null, always: true },
  { label: "HTML/CSS", matches: ["HTML", "CSS"], always: true },
  { label: "JavaScript", matches: ["JavaScript"], always: true },
  { label: "Java", matches: ["Java"] },
  { label: "Python", matches: ["Python"] },
];

const filterBar = document.querySelector(".project-filters");
const filterList = document.querySelector("#project-filters");
const filterStatus = document.querySelector("#project-status");

let activeFilter = "All";

function projectsFor(filter) {
  if (!filter || !filter.matches) return projects;
  return projects.filter((project) => (project.tags ?? []).some((tag) => filter.matches.includes(tag)));
}

function renderFilters() {
  if (!filterList) return;

  filterList.innerHTML = filters
    .filter((filter) => filter.always || projectsFor(filter).length > 0)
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

  filterList?.querySelectorAll(".project-filter").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
  });

  if (filterStatus) {
    const noun = matching.length === 1 ? "project" : "projects";
    filterStatus.textContent = filter.matches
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
   5. CARD ROWS (data-rail)
   On phones some card lists become rows that swipe sideways
   (see style.css). While a row actually scrolls, it is made
   reachable with Tab (so arrow keys can scroll it) and, if it
   is not already a list, named as a region for screen readers.
   ========================================================= */

const rails = document.querySelectorAll("[data-rail]");

function updateRails() {
  rails.forEach((rail) => {
    const scrolls = rail.scrollWidth > rail.clientWidth + 1;
    const isList = rail.tagName === "OL" || rail.tagName === "UL";

    if (scrolls) {
      rail.tabIndex = 0;
      rail.setAttribute("aria-label", rail.dataset.railLabel || "Cards");
      if (!isList) rail.setAttribute("role", "region");
    } else {
      rail.removeAttribute("tabindex");
      rail.removeAttribute("aria-label");
      if (!isList) rail.removeAttribute("role");
    }
  });
}

// Only the rows themselves are watched: their width changes with
// the screen, not with every change in the page's height.
if (rails.length) {
  const watcher = new ResizeObserver(updateRails);
  rails.forEach((rail) => watcher.observe(rail));
}
