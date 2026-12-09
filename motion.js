/* =========================================================
   Shubham Bhavar — motion and small interactions

   1. Opening sequence: once per visit (the class "intro" is set
      in index.html before the first paint)
   2. Header: hides while scrolling down, returns on the way up;
      the link of the section on screen is marked
   3. Scroll progress bar (where CSS scroll timelines are missing)
   4. Reveals: elements rise in as they reach the screen (project
      rows that arrive together are staggered); content reached
      with Tab shows at once
   5. Count-ups for the numbers
   6. Pointer effects (mouse or trackpad only, motion allowed):
      the cursor, a light that follows it in the colours of the
      section in view, magnetic buttons, project picture and
      portrait tilt, panel light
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
    // Project rows that arrive together (after a filter, or on a tall
    // screen) open one after another rather than all at once.
    let row = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      if (entry.target.matches(".case")) entry.target.style.setProperty("--d", String(row++ * 1.6));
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


/* ---------- 6. Pointer: cursor, light, magnetic buttons, tilt ----------
   Mouse or trackpad only, with motion allowed: touch, keyboard and
   reduced motion keep the system cursor and a still page. One
   pointermove listener (delegated, so project cards re-rendered by the
   filters need nothing new) and one animation-frame loop drive it all;
   the loop stops as soon as nothing is moving. */
function pointerEffects() {
  if (!finePointer.matches || reduceMotion.matches) return;

  // What the cursor turns into, checked in this order.
  const BUTTON = ".button, button, .project-card__link, .project-filter, summary, [role='button']";
  const LINK = "a, label, select, .heatmap__day[data-index]";
  const CARD = ".case__shot, .case__art";
  const TEXT = "p, li, h1, h2, h3, h4, dt, dd, figcaption, blockquote, code, time";
  const MAGNETIC = "[data-magnetic], .project-card__link";
  const LIT = ".panel, .award";

  let dot = null, ring = null, pulse = null, light = null;
  let x = 0, y = 0, ringX = 0, ringY = 0, lightX = 0, lightY = 0, frame = 0;
  let magnet = null, card = null, tilt = null;

  const make = (className, parent) => {
    const element = document.createElement("div");
    element.className = className;
    element.setAttribute("aria-hidden", "true");
    parent.append(element);
    return element;
  };
  // Made on the first mouse movement, so nothing is added without one.
  function build() {
    dot = make("cursor-dot", document.body);
    ring = make("cursor-ring", document.body);
    pulse = make("cursor-pulse", document.body);
    // Inside main, so it sits under the content with the section light.
    light = make("ambient-light", $("#main-content") || document.body);
    ringX = lightX = x;
    ringY = lightY = y;
    root.classList.add("has-cursor");
    watchZones();
  }

  // The ring trails the dot; the light trails further behind, slowly.
  // Position uses `translate`, which CSS applies after `scale`, so the
  // ring can grow or shrink without moving away from the pointer.
  const loop = () => {
    ringX += (x - ringX) * 0.2;
    ringY += (y - ringY) * 0.2;
    lightX += (x - lightX) * 0.07;
    lightY += (y - lightY) * 0.07;
    ring.style.translate = `${ringX}px ${ringY}px`;
    light.style.translate = `${lightX}px ${lightY}px`;
    const left = Math.abs(x - ringX) + Math.abs(y - ringY) + Math.abs(x - lightX) + Math.abs(y - lightY);
    frame = left > 0.3 ? requestAnimationFrame(loop) : 0;
  };

  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
  const setVars = (element, vars) => {
    for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, value);
  };

  // Magnetic buttons lean a little towards the pointer, never far.
  function pull(element, event) {
    const box = element.getBoundingClientRect();
    const limit = Math.min(10, box.height * 0.22);
    setVars(element, {
      "--mag-x": `${clamp((event.clientX - (box.left + box.width / 2)) * 0.22, limit)}px`,
      "--mag-y": `${clamp((event.clientY - (box.top + box.height / 2)) * 0.3, limit)}px`,
    });
  }
  const release = (element) => setVars(element, { "--mag-x": "0px", "--mag-y": "0px" });

  // Where the pointer is over an element, from 0 to 1 each way.
  function spot(element, event) {
    const box = element.getBoundingClientRect();
    return {
      px: Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)),
      py: Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)),
    };
  }
  const angles = ({ px, py }, degrees) => ({
    "--ry": `${((px - 0.5) * degrees).toFixed(2)}deg`,
    "--rx": `${((0.5 - py) * degrees).toFixed(2)}deg`,
  });
  // Project pictures tilt up to 5 degrees; the border light and the
  // shadow follow the pointer. They settle back slowly when it leaves.
  const settle = (element) => {
    element.classList.remove("is-tilting");
    setVars(element, { "--rx": "0deg", "--ry": "0deg", "--sx": "0", "--sy": "0" });
  };
  // The portrait keeps its own 10 degrees and a sheen that follows.
  const portraitOf = (element) => $(".portrait__frame", element) || element;

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    x = event.clientX;
    y = event.clientY;
    if (!dot) build();
    dot.style.translate = `${x}px ${y}px`;
    root.classList.add("cursor-visible");
    if (!frame) frame = requestAnimationFrame(loop);

    const target = event.target instanceof Element ? event.target : null;

    const nextMagnet = target?.closest(MAGNETIC) || null;
    if (magnet && magnet !== nextMagnet) release(magnet);
    magnet = nextMagnet;
    if (magnet) pull(magnet, event);

    const nextCard = target?.closest(CARD) || null;
    if (card && card !== nextCard) settle(card);
    card = nextCard;
    if (card) {
      card.classList.add("is-tilting");
      const at = spot(card, event);
      setVars(card, {
        ...angles(at, 5),
        "--gx": `${(at.px * 100).toFixed(1)}%`,
        "--gy": `${(at.py * 100).toFixed(1)}%`,
        "--sx": ((at.px - 0.5) * 2).toFixed(3),
        "--sy": ((at.py - 0.5) * 2).toFixed(3),
      });
    }

    const nextTilt = target?.closest("[data-tilt]") || null;
    if (tilt && tilt !== nextTilt) setVars(portraitOf(tilt), { "--rx": "0deg", "--ry": "0deg" });
    tilt = nextTilt;
    if (tilt) {
      const at = spot(tilt, event);
      setVars(portraitOf(tilt), {
        ...angles(at, 10),
        "--sx": `${(at.px * 100).toFixed(1)}%`,
        "--sy": `${(at.py * 100).toFixed(1)}%`,
      });
    }

    // Skill panels and award cards: a light follows the pointer.
    const lit = target?.closest(LIT);
    if (lit) {
      const box = lit.getBoundingClientRect();
      setVars(lit, { "--px": `${event.clientX - box.left}px`, "--py": `${event.clientY - box.top}px` });
    }
  }, { passive: true });

  document.addEventListener("pointerover", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    root.dataset.cursor = !target ? ""
      : target.closest(BUTTON) ? "button"
      : target.closest(LINK) ? "link"
      : target.closest(CARD) ? "card"
      : target.closest(TEXT) ? "text"
      : "";
  });
  root.addEventListener("mouseleave", () => {
    root.classList.remove("cursor-visible");
    if (magnet) release(magnet);
    if (card) settle(card);
    if (tilt) setVars(portraitOf(tilt), { "--rx": "0deg", "--ry": "0deg" });
    magnet = card = tilt = null;
  });
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || !pulse) return;
    root.classList.add("cursor-down");
    // One faint ripple from the click point.
    pulse.style.translate = `${event.clientX}px ${event.clientY}px`;
    pulse.animate(
      [{ opacity: 0.55, scale: 0.4 }, { opacity: 0, scale: 2.2 }],
      { duration: 520, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  });
  document.addEventListener("pointerup", () => root.classList.remove("cursor-down"));

  // The pointer light takes the colours of the section in the middle
  // of the screen; CSS fades between them.
  function watchZones() {
    if (!("IntersectionObserver" in window)) return;
    const zones = new IntersectionObserver((entries) => {
      const current = entries.find((entry) => entry.isIntersecting);
      if (!current) return;
      const style = getComputedStyle(current.target);
      const a = style.getPropertyValue("--tint-a").trim();
      const b = style.getPropertyValue("--tint-b").trim();
      if (!a || !b) return;
      light.style.setProperty("--light-a", `rgb(${a} / 0.06)`);
      light.style.setProperty("--light-b", `rgb(${b} / 0.035)`);
    }, { rootMargin: "-50% 0px -50% 0px" });
    $$("[data-hero], .numbers, .section").forEach((zone) => zones.observe(zone));
  }
}
pointerEffects();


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
