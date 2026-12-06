/* =========================================================
   Shubham Bhavar — motion and small interactions

   1. Opening sequence: once per visit (the class "intro" is set
      in index.html before the first paint)
   2. Header: hides while scrolling down, returns on the way up;
      the link of the section on screen is marked
   3. Scroll progress bar (where CSS scroll timelines are missing)
   4. Reveals: elements rise in as they reach the screen; content
      reached with Tab shows at once
   5. Count-ups for the numbers
   6. Pointer effects (mouse or trackpad only, motion allowed):
      hero light, magnetic buttons, portrait tilt, panel light,
      and the cursor
   7. Skill notes, copy email, ticker
   8. The contribution heatmap, loaded when its section is near

   Every effect respects prefers-reduced-motion: with it, content
   is simply shown, nothing moves on its own.
   ========================================================= */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const root = document.documentElement;
root.classList.add("motion");   // tells the fallback in index.html we are running
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");


/* ---------- 1. Opening sequence ---------- */
const hero = $("[data-hero]");
const INTRO_MS = 1700;

function startHero() {
  root.classList.remove("intro");
  hero?.classList.add("is-ready");
}
if (root.classList.contains("intro")) setTimeout(startHero, INTRO_MS);
else requestAnimationFrame(startHero);

// Tabbing into the hero before it has appeared skips the rest of
// the opening, so the focused link is never hidden.
// (Focus anywhere counts: the opening covers the whole screen.)
document.addEventListener("focusin", () => {
  if (!hero || hero.classList.contains("is-ready")) return;
  hero.classList.add("is-instant");
  startHero();
  setTimeout(() => hero.classList.remove("is-instant"), 100);
});


/* ---------- 2. Header ---------- */
const header = $("[data-header]");
if (header) {
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);
    const menuOpen = header.classList.contains("is-open");
    const focusInside = header.contains(document.activeElement);
    if (!menuOpen && !focusInside && y > 480 && y > lastY + 4) header.classList.add("is-hidden");
    if (y < lastY - 4 || y <= 480) header.classList.remove("is-hidden");
    lastY = y;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
  onScroll();

  // The link of the section in the middle of the screen is marked.
  const links = $$(".site-nav__link");
  const byId = new Map(links.map((link) => [link.hash.slice(1), link]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.removeAttribute("aria-current"));
      byId.get(entry.target.id)?.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-45% 0px -54% 0px" });
  $$("main > section[id]").forEach((section) => spy.observe(section));
}


/* ---------- 3. Scroll progress ---------- */
const bar = $(".scroll-progress");
if (bar && !CSS.supports("animation-timeline: scroll()")) {
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty("--progress", max > 0 ? (window.scrollY / max).toFixed(4) : "0");
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}


/* ---------- 4. Reveals ---------- */
const REVEAL = "[data-reveal], .case, .contact__title, .signature, [data-timeline]";

function reveal(element, instant = false) {
  if (element.classList.contains("is-in")) return;
  if (instant) element.classList.add("is-instant");
  element.classList.add("is-in");
  element.querySelectorAll("[data-count]").forEach(countUp);
  if (element.matches("[data-count]")) countUp(element);
}

const revealer = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      revealer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 })
  : null;

function watch(elements) {
  elements.forEach((element) => {
    if (revealer) revealer.observe(element);
    else reveal(element, true);
  });
}
watch($$(REVEAL));
document.addEventListener("projects:rendered", () => watch($$(".case:not(.is-in)")));

// Content reached with Tab is shown at once, never half faded.
document.addEventListener("focusin", (event) => {
  const target = event.target.closest?.(REVEAL);
  if (target) reveal(target, true);
});


/* ---------- 5. Count-ups ---------- */
function countUp(element) {
  if (element.dataset.counted) return;
  element.dataset.counted = "1";
  const target = Number(element.dataset.count);
  const decimals = Number(element.dataset.decimals || 0);
  const show = (value) => {
    element.textContent = decimals
      ? value.toFixed(decimals)
      : new Intl.NumberFormat("en-US").format(Math.round(value));
  };
  if (reduceMotion.matches || !Number.isFinite(target)) return show(target);
  const start = performance.now();
  const duration = 1400;
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    show(target * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}


/* ---------- 6. Pointer effects ---------- */
function pointerEffects() {
  if (!finePointer.matches || reduceMotion.matches) return;

  // The hero's light follows the pointer.
  if (hero) {
    let frame = 0;
    hero.addEventListener("pointermove", (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        hero.style.setProperty("--mx", `${((event.clientX - box.left) / box.width) * 100}%`);
        hero.style.setProperty("--my", `${((event.clientY - box.top) / box.height) * 100}%`);
      });
    });
  }

  // Magnetic buttons lean a little towards the pointer.
  $$("[data-magnetic]").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const box = button.getBoundingClientRect();
      button.style.setProperty("--mag-x", `${(event.clientX - (box.left + box.width / 2)) * 0.2}px`);
      button.style.setProperty("--mag-y", `${(event.clientY - (box.top + box.height / 2)) * 0.2}px`);
    });
    button.addEventListener("pointerleave", () => {
      button.style.setProperty("--mag-x", "0px");
      button.style.setProperty("--mag-y", "0px");
    });
  });

  // The portrait tilts towards the pointer; a soft sheen follows it.
  $$("[data-tilt]").forEach((element) => {
    const frame = $(".portrait__frame", element) || element;
    element.addEventListener("pointermove", (event) => {
      const box = element.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      frame.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
      frame.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
      frame.style.setProperty("--sx", `${x * 100}%`);
      frame.style.setProperty("--sy", `${y * 100}%`);
    });
    element.addEventListener("pointerleave", () => {
      frame.style.setProperty("--rx", "0deg");
      frame.style.setProperty("--ry", "0deg");
    });
  });

  // Skill panels and award cards: a light follows the pointer.
  $$(".panel, .award").forEach((panel) => {
    panel.addEventListener("pointermove", (event) => {
      const box = panel.getBoundingClientRect();
      panel.style.setProperty("--px", `${event.clientX - box.left}px`);
      panel.style.setProperty("--py", `${event.clientY - box.top}px`);
    });
  });
}
pointerEffects();

// The cursor: a teal dot, with a ring that trails it like the orbits
// round the portrait. The ring opens over anything you can click and
// becomes a caret over text. Mouse or trackpad only, motion allowed;
// touch, keyboard and reduced motion keep the system cursor.
function customCursor() {
  if (!finePointer.matches || reduceMotion.matches) return;
  let dot = null;
  let ring = null;
  const LINK = "a, button, summary, label, select, [role='button'], .heatmap__day[data-index]";
  const TEXT = "p, li, h1, h2, h3, h4, dt, dd, figcaption, blockquote, code, time";
  // Position uses `translate`, which CSS applies after `scale`, so the
  // ring can grow or shrink without moving away from the pointer.
  let x = 0, y = 0, ringX = 0, ringY = 0, frame = 0;

  const follow = () => {
    ringX += (x - ringX) * 0.2;
    ringY += (y - ringY) * 0.2;
    ring.style.translate = `${ringX}px ${ringY}px`;
    frame = Math.abs(x - ringX) + Math.abs(y - ringY) > 0.1 ? requestAnimationFrame(follow) : 0;
  };
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    x = event.clientX;
    y = event.clientY;
    // Made on the first movement, so nothing is added without a mouse.
    if (!dot) {
      dot = document.createElement("div");
      ring = document.createElement("div");
      dot.className = "cursor-dot";
      ring.className = "cursor-ring";
      for (const element of [dot, ring]) {
        element.setAttribute("aria-hidden", "true");
        document.body.append(element);
      }
      ringX = x;
      ringY = y;
      root.classList.add("has-cursor");
    }
    dot.style.translate = `${x}px ${y}px`;
    root.classList.add("cursor-visible");
    if (!frame) frame = requestAnimationFrame(follow);
  }, { passive: true });
  document.addEventListener("pointerover", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    root.dataset.cursor = target?.closest(LINK) ? "link" : target?.closest(TEXT) ? "text" : "";
  });
  root.addEventListener("mouseleave", () => root.classList.remove("cursor-visible"));
  document.addEventListener("pointerdown", () => root.classList.add("cursor-down"));
  document.addEventListener("pointerup", () => root.classList.remove("cursor-down"));
}
customCursor();


/* ---------- 7. Skill notes, copy email, ticker ---------- */
$$(".panel").forEach((panel) => {
  const note = $(".panel__note", panel);
  if (!note) return;
  const fallback = note.textContent;
  let pinned = null;
  const show = (skill) => {
    note.textContent = skill.dataset.note;
    note.classList.add("is-context");
  };
  const reset = () => {
    if (pinned) return show(pinned);
    note.textContent = fallback;
    note.classList.remove("is-context");
  };
  $$("button.skill", panel).forEach((skill) => {
    skill.setAttribute("aria-pressed", "false");
    skill.setAttribute("aria-describedby", note.id || (note.id = `note-${Math.random().toString(36).slice(2, 8)}`));
    skill.addEventListener("mouseenter", () => show(skill));
    skill.addEventListener("focus", () => show(skill));
    skill.addEventListener("mouseleave", reset);
    skill.addEventListener("blur", reset);
    // A tap or Enter pins the note (useful on touch screens).
    skill.addEventListener("click", () => {
      const same = pinned === skill;
      $$("button.skill", panel).forEach((other) => other.setAttribute("aria-pressed", "false"));
      pinned = same ? null : skill;
      skill.setAttribute("aria-pressed", String(!same));
      if (same) reset();
      else show(skill);
    });
  });
});

const copyButton = $("[data-copy]");
if (copyButton) {
  const label = $("[data-copy-label]", copyButton);
  const icon = $("[data-copy-icon]", copyButton);
  const status = $("[data-copy-status]");
  let timer = 0;
  copyButton.addEventListener("click", async () => {
    const text = copyButton.dataset.copy;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    label.textContent = ok ? "Copied" : "Press Ctrl+C";
    icon?.setAttribute("href", ok ? "#i-check" : "#i-copy");
    if (status) status.textContent = ok ? "Email address copied" : `Copy failed. The address is ${text}`;
    clearTimeout(timer);
    timer = setTimeout(() => {
      label.textContent = "Copy email";
      icon?.setAttribute("href", "#i-copy");
    }, 2200);
  });
}

// The ticker's items are repeated once so the loop is seamless.
const track = $(".ticker__track");
if (track && !reduceMotion.matches) {
  [...track.children].forEach((item) => {
    const copy = item.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.append(copy);
  });
}

// Endless decorations (orbits, ticker, project drawings) pause
// while they are off screen.
const pauser = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.target.classList.toggle("is-offscreen", !entry.isIntersecting));
});
function watchLoops() {
  $$("[data-hero], .case__art").forEach((element) => pauser.observe(element));
}
watchLoops();
document.addEventListener("projects:rendered", watchLoops);


/* ---------- 8. Heatmap ---------- */
const heatmap = $("[data-heatmap]");
if (heatmap) {
  const load = () => import("./heatmap.js").then(({ initHeatmap }) => initHeatmap(heatmap));
  if ("IntersectionObserver" in window) {
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      load();
    }, { rootMargin: "600px 0px" });
    near.observe(heatmap);
  } else {
    load();
  }
}
