/* =========================================================
   Shubham Bhavar — scroll entrances without GSAP

   Who does what
   - This file: which section the navigation marks as current,
     and (when the page has the "reveal" class) the one-time
     scroll entrances: section marks and titles, cards rising in,
     and the number count-ups.
   - style.css (section 17): the entrances themselves, as CSS
     keyframes. This file only says when an element has been
     seen; the browser animates it on the compositor.
   - animations.js (GSAP): the desktop hero only.

   An IntersectionObserver reports what came into view without
   the page being measured, so none of this forces a layout at
   load.

   Reduced motion: the head script adds "reveal" only when motion
   is allowed, and the CSS that hides waiting elements sits inside
   a (prefers-reduced-motion: no-preference) query, so switching
   reduced motion on later shows everything at once.
   ========================================================= */

"use strict";

(() => {
  const root = document.documentElement;

  /* -------------------------------------------------------
     1. Current section in the navigation
     A section is current while it crosses the middle of the
     screen. aria-current tells screen readers as well. Runs
     with or without motion: it is information, not movement.
     ------------------------------------------------------- */
  const navLinks = [...document.querySelectorAll(".site-nav__link")];
  const sections = [...document.querySelectorAll(".site-main > section[id]")];

  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const markCurrent = (id) => {
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };
    // The observed area is a thin band across the middle of the screen.
    const middle = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry) => markCurrent(entry.target.id));
    }, { rootMargin: "-49% 0px -50% 0px" });
    sections.forEach((section) => middle.observe(section));
  }


  /* -------------------------------------------------------
     2. Entrances (only with the "reveal" class)
     ------------------------------------------------------- */
  if (!root.classList.contains("reveal") || !("IntersectionObserver" in window)) {
    root.classList.remove("reveal");
    return;
  }

  // Cards that rise in, and ones that only fade (they carry
  // their own CSS transform). Mirrored in style.css section 17.
  const RISE = [
    ".about__paragraph", ".about__interests", ".principle",
    ".experience__note", ".experience-card", ".education-card",
    ".project-filters", ".project-card",
    ".achievement-card", ".scholarship-card", ".certificate-card",
    ".skill-group", ".profile-card", ".contact__intro",
  ].join(", ");
  const FADE = ".contact__details";
  const CARDS = `${RISE}, ${FADE}`;
  const STAGGER = 80;          // ms between cards that arrive together

  const isSeen = (element) => element.classList.contains("is-seen");

  // `bottom` is how far above the bottom edge of the screen an
  // element must reach before it counts as seen.
  function whenSeen(onSeen, bottom) {
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
      if (!seen.length) return;
      seen.forEach((element) => observer.unobserve(element));
      onSeen(seen);
    }, { rootMargin: `0px 0px -${bottom} 0px` });
    return observer;
  }

  // Marks elements as seen; CSS plays their entrance. Elements
  // that arrive together follow one another.
  function show(elements, { instant = false, stagger = STAGGER, count = !instant } = {}) {
    elements.filter((element) => !isSeen(element)).forEach((element, index) => {
      if (instant) element.classList.add("is-instant");
      else element.style.setProperty("--reveal-delay", `${index * stagger}ms`);
      element.classList.add("is-seen");
      if (count) countUp(element);
    });
  }


  /* ---------- 2a. Sections: the teal mark draws, the title rises ---------- */
  const chapters = sections.filter((section) => !section.classList.contains("hero"));
  const chapterWatch = whenSeen((seen) => show(seen, { stagger: 0 }), "18%");
  chapters.forEach((section) => chapterWatch.observe(section));


  /* ---------- 2b. Cards ---------- */
  const cardWatch = whenSeen((seen) => show(seen), "10%");
  const watchCards = () => document.querySelectorAll(CARDS).forEach((card) => {
    if (!isSeen(card)) cardWatch.observe(card);
  });
  watchCards();

  // Safety net: once the footer is in view (the end of the page),
  // anything still waiting above it is shown.
  const footer = document.querySelector(".site-footer");
  if (footer) {
    const footerWatch = whenSeen(() => {
      show([...chapters, ...document.querySelectorAll(CARDS)]
        .filter((element) => !isSeen(element) && element.getBoundingClientRect().top < window.innerHeight));
    }, "0%");
    footerWatch.observe(footer);
  }

  // Keyboard: anything that receives focus before it has been
  // scrolled to appears at once, with its section, so focus is
  // never on something invisible. Waiting elements are only
  // transparent, never hidden, so they stay in the Tab order.
  document.addEventListener("focusin", (event) => {
    const waiting = [];
    for (let node = event.target.closest(`${CARDS}, .site-main > section`); node; node = node.parentElement?.closest(`${CARDS}, .site-main > section`)) {
      waiting.push(node);
    }
    show(waiting, { instant: true });
  });

  // After a filter re-renders the project list (script.js fires
  // "projects:rendered"), the new cards settle in quickly.
  document.addEventListener("projects:rendered", () => {
    const cards = [...document.querySelectorAll("#project-list .project-card, #project-list .projects__empty")];
    cards.forEach((card) => card.classList.add("is-settling"));
    show(cards, { stagger: 50, count: false });
  });


  /* ---------- 2c. Count-ups ----------
     Ranks and the LeetCode total count up once, when their card
     appears. Missing digits are held by figure spaces (as wide as
     a digit in tabular figures), so the number never changes
     width. The text always ends exactly as written in the page. */
  const NUMBERS = ".achievement-card__rank, .project-card__stat-value";
  const easeOut = (t) => 1 - (1 - t) ** 3;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function countUp(container) {
    if (reducedMotion.matches) return;
    container.querySelectorAll(NUMBERS).forEach((element) => {
      if (element.dataset.counted) return;
      element.dataset.counted = "true";
      const finalText = element.textContent;
      const match = finalText.match(/\d[\d,]*/);
      if (!match) return;
      const target = Number(match[0].replaceAll(",", ""));
      const width = match[0].length;
      const before = finalText.slice(0, match.index);
      const after = finalText.slice(match.index + match[0].length);
      const duration = target > 50 ? 1400 : 800;
      let start;

      const frame = (now) => {
        start ??= now;
        const progress = Math.min((now - start) / duration, 1);
        if (progress < 1) {
          const digits = Math.round(target * easeOut(progress)).toLocaleString("en-US").padStart(width, " ");
          element.textContent = `${before}${digits}${after}`;
          requestAnimationFrame(frame);
        } else {
          element.textContent = finalText;
        }
      };
      requestAnimationFrame(frame);
    });
  }
})();
