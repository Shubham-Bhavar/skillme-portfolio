/* =========================================================
   Shubham Bhavar — motion and small interactions

   1. The opening: once per visit (the class "intro" is set in
      index.html before the first paint); skippable
   2. Header: hides while scrolling down, returns on the way up;
      the link of the section on screen is marked
   3. Scroll progress bar (where CSS scroll timelines are missing)
   4. Reveals: elements rise in as they reach the screen (project
      rows that arrive together are staggered); content reached
      with Tab shows at once
   5. The 3D objects turn with the scroll and towards the mouse;
      depth in the desk picture
   6. Pointer effects (mouse or trackpad only, motion allowed):
      the cursor, magnetic buttons, and the tilt of pictures,
      cards, the portrait and the desk
   7. Skill notes, copy email, drawings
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


/* ---------- 1. The opening ----------
   On the first page of a visit the studio waits in the dark until its
   lamp comes on (timed in index.html); then it moves to its place
   while the text rises (CSS animations under html.intro). Taking
   "intro" away leaves everything in its final place. */
const hero = $("[data-hero]");
const ARRIVE_MS = 1800;

function startHero() {
  hero?.classList.add("is-ready");
}
requestAnimationFrame(startHero);

if (root.classList.contains("intro")) {
  let timer = 0;
  const skipOn = ["keydown", "pointerdown", "wheel", "touchmove"];
  const endIntro = () => {
    clearTimeout(timer);
    root.classList.remove("intro", "booting", "lights-off");
    skipOn.forEach((type) => window.removeEventListener(type, endIntro));
  };
  const arrive = () => { timer = setTimeout(endIntro, ARRIVE_MS); };
  if (root.classList.contains("booting")) window.addEventListener("lamp-on", arrive, { once: true });
  else arrive();
  skipOn.forEach((type) => window.addEventListener(type, endIntro, { passive: true }));
}

// The sections below are laid out one by one while the browser is free
// (see "content-visibility" in style.css), or together when a link
// inside the page needs their exact places.
const waiting = $$("main > section:not(.hero)");
const readyAll = () => waiting.splice(0).forEach((section) => section.classList.add("is-ready"));
const readyNext = () => {
  waiting.shift()?.classList.add("is-ready");
  if (waiting.length) whenFree(readyNext);
};
const whenFree = (task) => ("requestIdleCallback" in window ? requestIdleCallback(task, { timeout: 600 }) : setTimeout(task, 60));
if (location.hash) readyAll();
else setTimeout(readyNext, root.classList.contains("intro") ? 3000 : 300);
document.addEventListener("click", (event) => { if (event.target.closest('a[href^="#"], button')) readyAll(); }, true);
window.addEventListener("wheel", readyAll, { once: true, passive: true });
window.addEventListener("touchmove", readyAll, { once: true, passive: true });

// Content reached with Tab before the hero has appeared shows at once.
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

  // The link of the section in the middle of the screen is marked. Two
  // sections have no link of their own: they belong to the one before.
  const PART_OF = { fit: "skills", repos: "activity" };
  const links = $$(".site-nav__link");
  const byId = new Map(links.map((link) => [link.hash.slice(1), link]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.removeAttribute("aria-current"));
      byId.get(PART_OF[entry.target.id] || entry.target.id)?.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-45% 0px -54% 0px" });
  $$(".hero, main > section[id]").forEach((section) => spy.observe(section));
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


/* ---------- 5. The 3D objects turn ----------
   Each picture is a strip of nineteen angles of one 3D object. The
   higher the object stands on the screen, the further it has turned;
   under the mouse it turns towards the pointer (an award anywhere on
   its card). It always passes through the angles in between, so the
   light runs over it instead of jumping. */
let pointAtObject = () => {};
const objects = $$("[data-object]");
if (objects.length && !reduceMotion.matches && "IntersectionObserver" in window) {
  const LAST = 18;
  const seen = new Set();
  const shown = new Map();
  let pointed = null;
  let lean = 0;
  let queued = 0;
  const wake = () => { queued ||= requestAnimationFrame(turn); };
  const turn = () => {
    queued = 0;
    let moving = false;
    seen.forEach((object) => {
      const box = object.getBoundingClientRect();
      const way = 1 - (box.top + box.height / 2) / window.innerHeight;
      const goal = Math.max(0, Math.min(LAST, Math.round(way * 21 - 0.5 + (object === pointed ? lean : 0))));
      const at = shown.get(object) ?? goal;
      const next = at + Math.sign(goal - at) * Math.ceil(Math.abs(goal - at) / 4);
      if (next !== goal) moving = true;
      if (next === shown.get(object)) return;
      shown.set(object, next);
      object.style.setProperty("--f", String(next));
    });
    if (moving) wake();
  };
  const watchObject = new IntersectionObserver((entries) => {
    entries.forEach((entry) => seen[entry.isIntersecting ? "add" : "delete"](entry.target));
    wake();
  });
  objects.forEach((object) => watchObject.observe(object));
  window.addEventListener("scroll", () => { if (seen.size) wake(); }, { passive: true });

  // Called with every mouse movement (section 6).
  pointAtObject = (target, event) => {
    const area = target?.closest("[data-object], .flip");
    const next = area ? (area.matches("[data-object]") ? area : $("[data-object]", area)) : null;
    if (!next && !pointed) return;
    if (next) {
      const box = area.getBoundingClientRect();
      lean = ((event.clientX - box.left) / box.width - 0.5) * 12;
    }
    pointed = next;
    wake();
  };
}


/* ---------- 5b. Depth in the desk picture ----------
   A small grey picture says how near each part is. With the pointer,
   near parts (mug, laptop) shift more than far ones (the chair), so the
   flat render behaves like a real scene. Drawn only while something
   moves; without a mouse, WebGL or with reduced motion the plain
   picture stays. */
const scene = $("[data-scene]");
if (scene && finePointer.matches && !reduceMotion.matches && window.matchMedia("(min-width: 64rem)").matches) {
  const load = (source) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
  const VERTEX = "attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
  const FRAGMENT = `precision mediump float;
    varying vec2 uv; uniform sampler2D picture, depth; uniform vec2 move;
    void main() {
      vec2 at = uv - move * (texture2D(depth, uv).r - 0.4);
      at = uv - move * (texture2D(depth, at).r - 0.4);
      gl_FragColor = texture2D(picture, at);
    }`;
  const start = async () => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const upload = (unit, image) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
        .forEach(([name, value]) => gl.texParameteri(gl.TEXTURE_2D, name, value));
    };
    gl.uniform1i(gl.getUniformLocation(program, "picture"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "depth"), 1);
    const move = gl.getUniformLocation(program, "move");
    upload(1, await load("images/studio/scene-depth.webp"));

    const now = [0, 0];
    const goal = [0, 0];
    let frame = 0;
    const draw = () => {
      gl.uniform2f(move, now[0], now[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const step = () => {
      let far = 0;
      [0, 1].forEach((axis) => {
        const gap = goal[axis] - now[axis];
        now[axis] += gap * 0.09;
        far = Math.max(far, Math.abs(gap));
      });
      draw();
      frame = far > 0.0002 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(step); };
    // The picture of the theme on screen, at the size it is shown.
    const show = async () => {
      const image = $$(".studio__img", scene).find((img) => getComputedStyle(img).display !== "none");
      const picture = await load(image.currentSrc || image.src);
      canvas.width = picture.naturalWidth;
      canvas.height = picture.naturalHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      upload(0, picture);
      draw();
    };
    await show();
    canvas.className = "studio__depth";
    canvas.setAttribute("aria-hidden", "true");
    scene.append(canvas);
    scene.classList.add("has-depth");
    canvas.addEventListener("webglcontextlost", () => { canvas.remove(); scene.classList.remove("has-depth"); });
    new MutationObserver(show).observe(document.body, { attributeFilter: ["class"] });

    hero.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      goal[0] = (event.clientX / window.innerWidth - 0.5) * 0.034;
      goal[1] = (0.5 - event.clientY / window.innerHeight) * 0.026;
      wake();
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { goal[0] = goal[1] = 0; wake(); });
  };
  // After the opening, when the browser is free.
  const later = () => whenFree(() => start().catch(() => {}));
  if (document.readyState === "complete") setTimeout(later, 2500);
  else window.addEventListener("load", () => setTimeout(later, 2500));
}


/* ---------- 6. Pointer: cursor, magnetic buttons, tilt ----------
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
  // The screenshot viewer has controls in it, so it does not tilt.
  const CARD = ".case__shot:not(.viewer), .award:not(.flip__face), .flip, .repo-card, .certs";
  const TEXT = "p, li, h1, h2, h3, h4, dt, dd, figcaption, blockquote, code, time";
  const MAGNETIC = "[data-magnetic], .project-card__link";

  let dot = null, ring = null, pulse = null;
  let x = 0, y = 0, ringX = 0, ringY = 0, frame = 0;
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
    ringX = x;
    ringY = y;
    root.classList.add("has-cursor");
  }

  // The ring trails the dot. Position uses `translate`, which CSS
  // applies after `scale`, so the ring can grow or shrink without
  // moving away from the pointer.
  const loop = () => {
    ringX += (x - ringX) * 0.2;
    ringY += (y - ringY) * 0.2;
    ring.style.translate = `${ringX}px ${ringY}px`;
    const left = Math.abs(x - ringX) + Math.abs(y - ringY);
    frame = left > 0.3 ? requestAnimationFrame(loop) : 0;
  };

  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
  const setVars = (element, vars) => {
    for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, value);
  };

  // Magnetic buttons lean towards the pointer by a few pixels at most.
  function pull(element, event) {
    const box = element.getBoundingClientRect();
    const limit = Math.min(4, box.height * 0.1);
    setVars(element, {
      "--mag-x": `${clamp((event.clientX - (box.left + box.width / 2)) * 0.1, limit)}px`,
      "--mag-y": `${clamp((event.clientY - (box.top + box.height / 2)) * 0.15, limit)}px`,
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
  // Project pictures tilt up to 3 degrees and their shadow leans away
  // from the pointer. They settle back slowly when it leaves.
  const settle = (element) => {
    element.classList.remove("is-tilting");
    setVars(element, { "--rx": "0deg", "--ry": "0deg", "--sx": "0", "--sy": "0" });
  };
  // The studio and the portrait tilt up to 4 degrees; the portrait's
  // sheen follows the pointer.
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
    pointAtObject(target, event);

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
        ...angles(at, 3),
        "--sx": ((at.px - 0.5) * 2).toFixed(3),
        "--sy": ((at.py - 0.5) * 2).toFixed(3),
      });
    }

    const nextTilt = target?.closest("[data-tilt]") || null;
    if (tilt && tilt !== nextTilt) setVars(portraitOf(tilt), { "--rx": "0deg", "--ry": "0deg" });
    tilt = nextTilt;
    if (tilt) {
      const at = spot(tilt, event);
      setVars(portraitOf(tilt), angles(at, 4));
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
    pointAtObject(null);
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
}
pointerEffects();


/* ---------- 7. Skill notes, copy email, drawings ---------- */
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

// The project drawings play once, when they first come into view;
// until then they wait, paused.
const pauser = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.target.classList.toggle("is-offscreen", !entry.isIntersecting));
});
function watchLoops() {
  $$("[data-hero]").forEach((element) => pauser.observe(element));
}
watchLoops();
document.addEventListener("projects:rendered", watchLoops);


/* ---------- 8. Heatmap ---------- */
const heatmap = $("[data-heatmap]");
if (heatmap) {
  const load = () => import("./heatmap.js?v=design1").then(({ initHeatmap }) => initHeatmap(heatmap));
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
