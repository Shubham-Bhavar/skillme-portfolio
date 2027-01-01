/* =========================================================
   Shubham Bhavar — cinema: the large movements of the site

   1. morph(): the one way this site moves between two states
   2. Circle: a jump to a section opens it from the click
   3. Portal: project cards open into case studies (portal.js)
   4. Liquid: the About section rises like water, and the portrait
      settles from a drop into its arch
   5. Hero: the zoom itself is CSS (scroll timelines); here only what
      CSS cannot do
   6. Achievement cards turn over

   No library: View Transitions, scroll timelines and clip-path are
   part of the browser. Where one is missing, or with reduced motion,
   the same content appears without the movement.

   A module, so it runs after script.js and interactive.js.
   ========================================================= */

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const all = (selector, from = document) => [...from.querySelectorAll(selector)];


/* ---------- 1. morph ----------
   `kind` picks the CSS animation (html[data-vt]). `from` and the
   result of `update` are lists of [element, name]: an element of the
   old state and one of the new state with the same name become one
   moving thing. `event` gives the centre of a circle; without one the
   last centre is used again. */
let running = null;
let named = [];

function setNames(list) {
  named.forEach((element) => { element.style.viewTransitionName = ""; });
  named = list.map(([element, name]) => {
    element.style.viewTransitionName = name;
    return element;
  });
}

// The centre is written for the transition layer only. As variables on
// <html> it would make the browser restyle every element of the page.
const originSheet = "adoptedStyleSheets" in document && "replaceSync" in CSSStyleSheet.prototype ? new CSSStyleSheet() : null;
if (originSheet) document.adoptedStyleSheets = [...document.adoptedStyleSheets, originSheet];

function setOrigin(event) {
  // From the keyboard there is no pointer: use the middle of the link.
  const box = event.target?.closest?.("a, button")?.getBoundingClientRect();
  const byPointer = event.clientX || event.clientY;
  const x = byPointer ? event.clientX : box ? box.left + box.width / 2 : window.innerWidth / 2;
  const y = byPointer ? event.clientY : box ? box.top + box.height / 2 : window.innerHeight / 2;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  originSheet?.replaceSync(`::view-transition { --vt-x: ${Math.round(x)}px; --vt-y: ${Math.round(y)}px; --vt-r: ${Math.ceil(reach)}px; }`);
}

async function morph(kind, from, update, event) {
  running?.skipTransition();
  if (!document.startViewTransition || reduceMotion.matches) {
    setNames([]);
    await update();
    return;
  }
  if (event) setOrigin(event);
  root.dataset.vt = kind;
  setNames(from);
  const transition = document.startViewTransition(async () => {
    setNames([]);
    setNames((await update()) ?? []);
  });
  running = transition;
  transition.ready.catch(() => {}); // skipped by a newer one, or a hidden tab
  await transition.finished.catch(() => {});
  if (running !== transition) return;
  running = null;
  setNames([]);
  delete root.dataset.vt;
}


/* ---------- 2. Circle ----------
   Links to a section open it as a circle from the click. The jump
   itself stays the browser's own (location.hash), so the address, Back
   and the keyboard position work as always. A section that is already
   close is simply scrolled to. */
const sections = new Set(all(".hero[id], main > section[id]").map((section) => section.id));

function sectionTop(section) {
  return section.id === "home" ? -window.scrollY : section.getBoundingClientRect().top;
}

function arrive(section) {
  if (reduceMotion.matches) return;
  // The heading rises while the circle opens over it.
  all(":scope > .section__head > :not(.object), :scope > .contact__title", section).forEach((element, index) => {
    if (element.matches("[data-reveal]")) element.classList.add("is-in", "is-instant");
    element.animate(
      [{ opacity: 0, transform: "translateY(2rem)" }, { opacity: 1, transform: "none" }],
      { duration: 700, delay: 160 + index * 90, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" },
    );
  });
}

function jump(hash) {
  const section = document.getElementById(hash.slice(1));
  if (location.hash !== hash) location.hash = hash;
  section.scrollIntoView({ behavior: "instant" });
  // The hero stays in place while it zooms, so "home" is the very top.
  if (section.id === "home") window.scrollTo({ top: 0, behavior: "instant" });
  if (typeof keepAim === "function") keepAim(section.id === "home" ? "" : section.id, "instant");
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[href^="#"]');
  if (!link || !sections.has(link.hash.slice(1))) return;
  const section = document.getElementById(link.hash.slice(1));
  if (reduceMotion.matches || !document.startViewTransition) {
    if (section.id !== "home") return; // the browser's own jump
    event.preventDefault();
    history.pushState(null, "", link.hash);
    window.scrollTo({ top: 0 });
    return;
  }
  if (Math.abs(sectionTop(section)) < window.innerHeight * 0.75) return;
  event.preventDefault();
  // The browser scrolls to a new address a moment later, by itself. It
  // must not glide there under the circle, so that stays off until the end.
  root.style.scrollBehavior = "auto";
  morph("circle", [], () => {
    jump(link.hash);
    arrive(section);
  }, event).then(() => {
    if (!running) root.style.scrollBehavior = "";
  });
});


/* ---------- 3. Portal ----------
   Its code and the case texts are only loaded when someone comes near
   the projects, or opens a case directly. */
const projectList = document.querySelector("#project-list");
let portal = null;
const loadPortal = () => (portal ??= Promise.all([import("./portal.js?v=design3"), import("./case-studies.js?v=design3")])
  .then(([{ createPortal }, { STUDIES }]) => createPortal({ morph, STUDIES }))
  .catch((error) => { portal = null; throw error; }));

if (projectList) {
  projectList.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const opener = event.target.closest("[data-case-open]");
    // Other links and buttons in the card keep their own job, and
    // selecting text does not open anything.
    if (!opener && (event.target.closest("a, button, .viewer__bar") || String(window.getSelection()))) return;
    const card = event.target.closest(".case");
    if (!card) return;
    event.preventDefault();
    const id = card.id.replace("project-", "");
    loadPortal()
      .then((ready) => ready.open(id, opener ?? card.querySelector("[data-case-open]"), event))
      .catch(() => { location.hash = card.id; });
  });

  // Links to a case from other parts of the page.
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("[data-case-link]");
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    loadPortal().then((ready) => ready.open(link.hash.slice(6), link, event)).catch(() => { location.hash = `project-${link.hash.slice(6)}`; });
  });

  const near = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    near.disconnect();
    loadPortal().catch(() => {});
  }, { rootMargin: "800px 0px" });
  near.observe(projectList);

  // Someone who opens the address of a case goes straight there.
  if (location.hash.startsWith("#case-")) {
    const id = location.hash.slice(6);
    const card = document.getElementById(`project-${id}`);
    if (card) {
      card.scrollIntoView({ behavior: "instant" });
      loadPortal().then((ready) => ready.show(id, null)).catch(() => {});
    }
  }
  // Forward to a case before its code was loaded.
  window.addEventListener("popstate", () => {
    if (!portal && location.hash.startsWith("#case-")) loadPortal().then((ready) => ready.show(ready.idFromHash(), null)).catch(() => {});
  });
}


/* ---------- 4. Liquid ----------
   Two shapes follow the scroll:
   - the surface: three waves along the top of About. They are high
     while the section rises and calm once it has arrived;
   - the portrait: a drop that settles into the arch, with two more
     drops behind it.
   Scrolling stirs the water and it comes to rest by itself, so nothing
   runs while the page is still. */
const liquid = document.querySelector("[data-liquid]");
const portrait = document.querySelector("[data-drop]");

if (liquid && portrait && !reduceMotion.matches && "IntersectionObserver" in window) {
  const about = liquid.closest("section");
  const waves = all("path", liquid);
  const arch = portrait.querySelector(".portrait__arch");
  const drops = all(".portrait__drop", portrait);
  const TURN = Math.PI * 2;
  // Phones draw the same shapes with fewer points, and every second frame.
  const small = window.matchMedia("(max-width: 47.99rem)").matches;
  const POINTS = small ? 48 : 96;
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => value * value * (3 - 2 * value);

  // The arch as a distance from the centre for each angle, in units of
  // its own width and height. It reaches 0.5rem further, over the ring.
  let archShape = null;
  function measureArch() {
    const { offsetWidth: w, offsetHeight: h } = arch;
    if (!w) return null;
    const ring = 8;
    const corner = 20;
    const inside = (x, y) => {
      if (x < -ring || x > w + ring || y < -ring || y > h + ring) return false;
      if (y < h * 0.4) return ((x - w / 2) / (w / 2 + ring)) ** 2 + ((y - h * 0.4) / (h * 0.4 + ring)) ** 2 <= 1;
      const cx = x < corner ? corner : x > w - corner ? w - corner : x;
      const cy = y > h - corner ? h - corner : y;
      return Math.hypot(x - cx, y - cy) <= corner + ring || (cx === x && cy === y);
    };
    return Array.from({ length: POINTS }, (_, i) => {
      const angle = (i / POINTS) * TURN;
      let near = 0;
      let far = 1.2;
      for (let step = 0; step < 14; step++) {
        const middle = (near + far) / 2;
        if (inside(w * (0.5 + Math.cos(angle) * middle), h * (0.5 + Math.sin(angle) * middle))) near = middle;
        else far = middle;
      }
      return near;
    });
  }

  const dropRadius = (angle, phase, size) => size + 0.035 * Math.sin(2 * angle + phase) + 0.025 * Math.sin(3 * angle - phase * 1.4);
  // `box` is how much larger than the arch the element is drawn, so a
  // wide drop is not cut off by its own box.
  function shape(settled, phase, size, box = 1) {
    return `polygon(${archShape.map((edge, i) => {
      const angle = (i / POINTS) * TURN;
      const radius = (dropRadius(angle, phase, size) * (1 - settled) + edge * settled) / box;
      return `${(50 + Math.cos(angle) * radius * 100).toFixed(2)}% ${(50 + Math.sin(angle) * radius * 100).toFixed(2)}%`;
    }).join(",")})`;
  }

  // One wave across 1200 units, closed along the bottom.
  function wave(height, phase, level) {
    const STEPS = small ? 9 : 16;
    const y = (i) => level
      + Math.sin((i / STEPS) * TURN * 1.1 + phase) * height
      + Math.sin((i / STEPS) * TURN * 2.3 - phase * 0.7) * height * 0.4;
    let path = `M0 ${y(0).toFixed(1)}`;
    for (let i = 1; i <= STEPS; i++) {
      const x = (i / STEPS) * 1200;
      const middle = x - 600 / STEPS;
      path += `Q${(x - 1200 / STEPS).toFixed(1)} ${y(i - 1).toFixed(1)} ${middle.toFixed(1)} ${((y(i - 1) + y(i)) / 2).toFixed(1)}`;
    }
    return `${path}L1200 ${y(STEPS).toFixed(1)}V200H0Z`;
  }

  let visible = false;
  let frame = 0;
  let lastY = window.scrollY;
  let stirred = 0; // how much the water moves right now, 0 to 1
  let phase = 0;
  let settledBefore = -1;
  let odd = false;

  function draw() {
    const view = window.innerHeight;
    const surface = about.getBoundingClientRect().top;
    const box = arch.getBoundingClientRect();
    const rising = clamp(surface / view);

    if (surface > -200 && surface < view + 200) {
      const height = 7 + 26 * rising + 22 * stirred;
      waves[0].setAttribute("d", wave(height * 1.15, phase * 0.8 + 1.9, 78));
      waves[1].setAttribute("d", wave(height, phase * 1.15 + 0.6, 108));
      waves[2].setAttribute("d", wave(height * 0.7, phase * 1.5, 140));
    }

    // Nothing to shape while the portrait is off the screen.
    if (settledBefore >= 0 && (box.top > view + 80 || box.bottom < -80)) return;
    // 0 while the portrait enters the screen, 1 when it stands in it.
    const settled = ease(clamp((view * 0.8 - box.top) / (view * 0.48)));
    if (settled !== settledBefore || (stirred > 0.01 && settled < 1)) {
      settledBefore = settled;
      arch.style.clipPath = settled < 1 ? shape(settled, phase * 1.2 + 0.4, 0.43) : "";
      drops.forEach((drop, i) => {
        // They follow a little later, and never settle completely.
        const late = ease(clamp(settled * 1.25 - 0.2 - i * 0.05)) * 0.4;
        drop.style.clipPath = shape(late, phase * (0.7 - i * 0.2) + 2.4 + i * 2.6, 0.56 + i * 0.05, 1.5);
      });
    }
  }

  function step() {
    const y = window.scrollY;
    stirred = Math.min(1, stirred * 0.94 + Math.abs(y - lastY) * 0.0016);
    lastY = y;
    phase += stirred * 0.09;
    odd = !odd;
    if (!small || odd || stirred <= 0.004) draw();
    frame = visible && stirred > 0.004 ? requestAnimationFrame(step) : 0;
  }
  const wake = () => {
    if (visible && !frame) frame = requestAnimationFrame(step);
  };

  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (!visible) return;
    archShape ??= measureArch();
    if (!archShape) return;
    lastY = window.scrollY;
    draw();
    wake();
  }, { rootMargin: "200px 0px" }).observe(about);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", () => {
    archShape = measureArch() ?? archShape;
    settledBefore = -1;
    if (visible && archShape) draw();
  });
}


/* ---------- 5. Hero ----------
   While the hero is zoomed away its links are invisible, so they must
   not take clicks; and someone who tabs back to them returns to the
   top, where they can be seen. */
const hero = document.querySelector("[data-hero]");
if (hero) {
  let past = false;
  // The same condition as in style.css: only there the hero stays in place.
  const held = window.matchMedia("(min-width: 64rem) and (min-height: 26rem), (min-width: 48rem) and (orientation: landscape) and (min-height: 26rem)");
  window.addEventListener("scroll", () => {
    const now = held.matches && window.scrollY > window.innerHeight * 0.4;
    if (now !== past) hero.classList.toggle("is-past", (past = now));
  }, { passive: true });
  hero.addEventListener("focusin", (event) => {
    if (window.scrollY > window.innerHeight * 0.12 && event.target.matches(":focus-visible") && getComputedStyle(hero).position === "sticky") {
      window.scrollTo({ top: 0 });
      return;
    }
    // Elsewhere the desk stays behind Projects: back to where it is whole.
    const end = hero.parentElement.offsetTop + hero.parentElement.offsetHeight - window.innerHeight;
    if (!held.matches && window.scrollY > end && event.target.matches(":focus-visible")) {
      window.scrollTo({ top: end, behavior: "instant" });
      if (event.target.getBoundingClientRect().top < 80) event.target.scrollIntoView({ block: "center", behavior: "instant" });
    }
  });
}


/* ---------- 6. Achievement cards ----------
   The whole card can be tapped; for the keyboard there is a button on
   each side. The side that faces away cannot be read or reached. */
all("[data-flip]").forEach((card) => {
  const [front, back] = all(".flip__face", card);
  const turn = (over) => {
    card.classList.toggle("is-over", over);
    front.inert = over;
    back.inert = !over;
    (over ? back : front).querySelector("[data-flip-turn]").focus({ preventScroll: true });
  };
  card.addEventListener("click", (event) => {
    if (event.target.closest("a") || String(window.getSelection())) return;
    turn(!card.classList.contains("is-over"));
  });
  card.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && card.classList.contains("is-over")) turn(false);
  });
});
