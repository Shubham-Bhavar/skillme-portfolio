/* The air around the 3D objects: fine dust in the light.
   The light itself is a picture, rendered with the object's own shadow
   in it (images/air/). The dust is a small particle system: every speck
   has a place in space, is bright inside the beam, dark in the object's
   shadow, and hidden when it floats behind it.
   It moves only when something stirs the air: the object turning with
   the page or under the mouse. Then it settles and the drawing stops. */

const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
const SPAN = 1.8; // the drawing is 1.8 times as wide as the object
const TURN = 0.0522; // one of the nineteen angles, in radians
const DAY = { light: [255, 255, 250], shade: [240, 251, 246] };
const NIGHT = { light: [226, 246, 238], shade: [96, 150, 140] };

// Where the light comes from: the same direction as in the render.
const unit = (v) => { const d = Math.hypot(...v); return v.map((n) => n / d); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const SUN = unit([-0.5, 0.83, 0.25]);
const SIDE = unit(cross([0, 0, 1], SUN));
const UP = cross(SUN, SIDE);
const ease = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };

function lightAt(p) {
  const side = dot(p, SIDE);
  const up = dot(p, UP);
  const far = dot(p, SUN);
  const beam = Math.exp(-(side * side + up * up) * 1.1);
  const shadow = far < 0 ? ease(0.62, 0.34, Math.hypot(side, up)) : 0;
  return beam * (1 - 0.8 * shadow);
}

// The desk lamp: a cone that opens from its shade, down to the right.
function lampAt([x, y]) {
  const right = 330 + (x / SPAN) * 330 - 152;
  const down = 330 - (y / SPAN) * 330 - 92;
  const along = right * 0.515 + down * 0.857;
  const aside = Math.abs(right * 0.857 - down * 0.515);
  return ease(0, 24, along) * ease(74 + along * 0.55, 40 + along * 0.3, aside) * ease(560, 240, along);
}

// Two kinds of air: round an object, and under the lamp.
const ROUND = { count: 34, light: lightAt, dark: 0.14, hides: (d) => d.z < 0 && Math.abs(d.x) < 0.66 && Math.abs(d.y) < 0.74, name: "object__dust" };
const LAMP = { count: 46, light: lampAt, dark: 0, hides: () => false, name: "studio__dust" };

// One soft dot per colour, drawn once.
const dots = {};
function speck([r, g, b]) {
  const key = `${r},${g},${b}`;
  if (dots[key]) return dots[key];
  const dot = document.createElement("canvas");
  dot.width = dot.height = 32;
  const draw = dot.getContext("2d");
  const fade = draw.createRadialGradient(16, 16, 0, 16, 16, 16);
  fade.addColorStop(0, `rgba(${key},1)`);
  fade.addColorStop(0.28, `rgba(${key},0.72)`);
  fade.addColorStop(1, `rgba(${key},0)`);
  draw.fillStyle = fade;
  draw.fillRect(0, 0, 32, 32);
  return (dots[key] = dot);
}

// The same dust on every visit: a small, fixed random sequence.
function dice(seed) {
  let n = seed;
  return () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
}

function air(object, index, kind) {
  const canvas = document.createElement("canvas");
  canvas.className = kind.name;
  canvas.setAttribute("aria-hidden", "true");
  object.append(canvas);
  const draw = canvas.getContext("2d");
  const roll = dice(9973 + index * 131);
  const dust = Array.from({ length: kind.count }, () => {
    const angle = roll() * 6.283;
    const away = 0.35 + 1.25 * Math.sqrt(roll());
    return { x: Math.sin(angle) * away, y: roll() * 2.7 - 1.25, z: Math.cos(angle) * away, vx: 0, vy: 0, vz: 0, size: 0.008 + 0.009 * roll() * roll(), beat: roll() * 6.283 };
  });
  let size = 0;
  let energy = 0;
  let spin = 0;
  let frame = 0;
  let before = 0;
  let clock = index * 7;
  let angle = null;
  let near = false;

  function paint() {
    const wide = canvas.offsetWidth;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (!wide) return;
    if (size !== Math.round(wide * ratio)) { size = Math.round(wide * ratio); canvas.width = canvas.height = size; }
    const tint = document.body.classList.contains("dark") ? NIGHT : DAY;
    const scale = size / (2 * SPAN);
    draw.clearRect(0, 0, size, size);
    for (const d of dust) {
      const depth = 1 / (1 - d.z * 0.16);
      const x = d.x * depth;
      const y = d.y * depth;
      const edge = ease(SPAN * 0.98, SPAN * 0.55, Math.hypot(x, y));
      if (edge <= 0 || kind.hides(d)) continue;
      const lit = kind.light([d.x, d.y, d.z]);
      const blur = 1 + Math.abs(d.z) * 0.7; // out of focus, near and far
      const r = d.size * depth * blur * 1.9 * scale;
      draw.globalAlpha = Math.min(1, edge * (kind.dark + 0.95 * lit) / Math.sqrt(blur));
      draw.drawImage(speck(lit > 0.3 ? tint.light : tint.shade), size / 2 + x * scale - r, size / 2 - y * scale - r, r * 2, r * 2);
    }
  }

  function step(now) {
    frame = 0;
    const dt = Math.min((now - before) / 1000, 0.04);
    before = now;
    clock += dt;
    energy *= Math.exp(-dt * 1.15);
    spin *= Math.exp(-dt * 3);
    const drag = Math.exp(-dt * 1.7);
    for (const d of dust) {
      // The turning object drags the air round with it, less further out.
      const hold = spin * Math.exp(-Math.hypot(d.x, d.z) * 0.9);
      d.vx += (hold * d.z * 2.4 + Math.sin(clock * 0.9 + d.beat + d.y * 2) * 0.16 * energy) * dt;
      d.vz += (-hold * d.x * 2.4 + Math.cos(clock * 0.7 + d.beat * 2 + d.x * 2) * 0.16 * energy) * dt;
      d.vy += (Math.sin(clock * 0.8 + d.beat * 3 + d.z * 2) * 0.13 * energy + 0.02 * energy) * dt;
      d.vx *= drag; d.vy *= drag; d.vz *= drag;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y > 1.5) d.y = -1.25;
      const far = Math.hypot(d.x, d.z);
      if (far > 1.75) { d.x *= 1.75 / far; d.z *= 1.75 / far; }
    }
    paint();
    if (near && energy > 0.02) frame = requestAnimationFrame(step);
  }

  return {
    object,
    paint,
    show(seen) {
      near = seen;
      if (!seen) { cancelAnimationFrame(frame); frame = 0; return; }
      paint();
    },
    stir() {
      const now = Number(object.style.getPropertyValue("--f"));
      const turned = angle === null ? 0 : (now - angle) * TURN;
      angle = now;
      this.blow(turned * 9, 0.25);
    },
    blow(round, more) {
      if (calm.matches) return;
      spin = Math.max(-3, Math.min(3, spin + round));
      energy = Math.min(1, energy + more);
      if (near && !frame) { before = performance.now(); frame = requestAnimationFrame(step); }
    },
  };
}

const objects = [...document.querySelectorAll(".section__head > [data-object], .contact > [data-object]")];
if (objects.length && "IntersectionObserver" in window) {
  const all = new Map();
  const turned = new MutationObserver((changes) => changes.forEach((change) => all.get(change.target)?.stir()));
  const watch = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting && !all.has(target)) {
      all.set(target, air(target, objects.indexOf(target), ROUND));
      turned.observe(target, { attributes: true, attributeFilter: ["style"] });
    }
    all.get(target)?.show(isIntersecting);
  }), { rootMargin: "10% 0px" });
  objects.forEach((object) => watch.observe(object));
  const repaint = () => all.forEach((one) => one.paint());
  new MutationObserver(repaint).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", repaint, { passive: true });
}

// The desk: the pointer stirs the air under the lamp.
const scene = document.querySelector("[data-scene]");
if (scene && window.matchMedia("(min-width: 48rem)").matches && "IntersectionObserver" in window) {
  const lamp = air(scene, 11, LAMP);
  new IntersectionObserver(([entry]) => { lamp.show(entry.isIntersecting); lamp.blow(0.3, 1); }).observe(scene);
  new MutationObserver(() => lamp.paint()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", () => lamp.paint(), { passive: true });
  scene.closest(".studio").addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") lamp.blow(event.movementX * 0.004, 0.03);
  }, { passive: true });
}
