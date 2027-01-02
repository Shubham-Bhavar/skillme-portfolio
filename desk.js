/* =========================================================
   Shubham Bhavar — the desk, alive

   One idea: he is at work, and his work shows.
   - He programs. Every key he presses writes a letter of his code, in
     light, on the wall behind him. Then he runs it: the screen lights him,
     the SB on the lid lights up, and the answer stands large on the wall.
     The first program says "Hello!", and he looks up at you.
   - Running it also sends one small cube (one contribution, as in the
     contribution grid) into the tile the program is about. The tile turns
     and its parts move.
   - His whole body takes part: bent over the keys while he types, his eyes
     follow the line; he looks up and leans back when the code runs.
   - He is not only a coder: after every other program he leans back, turns
     to you, and a light rises behind him.
   - He breathes and blinks, and his coffee steams.
   - When the pointer moves, he looks at it. A tile under the pointer
     moves at once; a press on the desk makes him run his code now; when
     you type in the terminal, he types with you.

   He is not covered by anything: the picture itself bends and is lit, in
   one WebGL shader. scene-depth says how near each part is, so near
   things shift more than far ones. The tiles are 24 rendered pictures
   each (images/studio/move-*.webp), made from the same 3D models as the
   still ones.

   It stops when the browser cannot keep up, when the lamp is switched
   off, when the hero or the tab is out of sight, and while a case study
   is open. On a phone there is no lamp to press, so he rests after four
   runs until the next touch. With reduced motion nothing of this is
   loaded; without a graphics chip only the tiles move, under the pointer.
   Loaded by motion.js.
   ========================================================= */

const root = document.documentElement;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const fine = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 48rem)");

const VERTEX = "attribute vec2 p; varying vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
// All places are in pixels of the large picture, 1888 x 1037.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D picture, depth;
uniform vec2 move;   // the pointer, for the depth
uniform vec4 body;   // breath, head right, head down, head tilt
uniform vec3 eyes;   // look right, look down, lids closed
uniform vec4 taps;   // three fingers of one hand, and the other hand
uniform vec2 hand;   // the hand wanders over the keys
uniform vec2 glow;   // light of the screen on him, light of the logo
uniform vec3 steam;  // time, strength, and 1 at night
uniform float brow;  // eyebrows up
uniform float aura;  // light from behind him
uniform vec3 torso;  // leaning back, left and right shoulder up
const vec2 SIZE = vec2(1888.0, 1037.0);

// The edge of an eyelid, from one corner (t = 0) to the other (t = 1).
float lidAt(vec4 c, float last, float t) { return c.x + t * (c.y + t * (c.z + t * (c.w + t * last))); }

vec2 eye(vec2 p, vec2 ends, vec4 up, float upLast, vec4 low, float lowLast, vec2 iris) {
  float t = (p.x - ends.x) / (ends.y - ends.x);
  if (t <= 0.0 || t >= 1.0) return p;
  float top = lidAt(up, upLast, t);
  float bottom = max(top, lidAt(low, lowLast, t));
  float crease = top - 9.0;
  if (p.y < crease || p.y > bottom + 1.5) return p;
  // Blinking: the skin above the eye stretches down, the lashes keep
  // their thickness.
  float lid = mix(top, bottom - 1.0, eyes.z);
  if (p.y < lid - 1.0) return vec2(p.x, crease + (p.y - crease) * 8.0 / (lid - 1.0 - crease));
  if (p.y < lid + 2.5) return vec2(p.x, top + p.y - lid);
  // Looking: the iris moves, the lids stay.
  vec2 q = p - eyes.xy * (1.0 - smoothstep(13.0, 31.0, distance(p, iris + eyes.xy)));
  float s = clamp((q.x - ends.x) / (ends.y - ends.x), 0.02, 0.98);
  return vec2(q.x, clamp(q.y, min(p.y, lidAt(up, upLast, s) + 2.5), max(p.y, lidAt(low, lowLast, s) - 1.5)));
}

float bump(vec2 p, vec2 middle, vec2 size) { vec2 d = (p - middle) / size; return exp(-dot(d, d)); }

// How much a place belongs to the finger with this tip.
float finger(vec2 p, vec2 tip) {
  vec2 d = p - tip;
  float along = dot(d, vec2(0.75, -0.66));
  float across = dot(d, vec2(0.66, 0.75));
  if (along < 0.0) along *= 4.0; // the keys under it stay where they are
  return exp(-along * along / 1800.0 - across * across / 130.0);
}

float hash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Steam above the coffee: three thin sheets of vapour. Each curls more the
// higher it is, has one clear and one soft edge like a fold in cloth, and
// thins out. They start inside the cup.
float steamAt(vec2 p) {
  vec2 s = p - vec2(1584.0, 802.0);
  if (steam.y <= 0.0 || abs(s.x) > 110.0 || s.y > 0.0 || s.y < -250.0) return 0.0;
  float h = -s.y / 250.0, sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float n = float(i), t = steam.x * (0.62 + 0.09 * n) + n * 2.3;
    float middle = (n - 1.0) * 13.0 * (1.0 - h) + sin(h * 4.6 - t * 1.25) * (4.0 + 30.0 * h) + sin(h * 10.0 - t * 2.0 + n) * 9.0 * h;
    float side = mod(n, 2.0) * 2.0 - 1.0;
    float u = (s.x - middle) * side, wide = 9.0 + 20.0 * h;
    float sheet = smoothstep(-0.8 * wide, 0.25 * wide, u) * exp(-max(u, 0.0) / (0.7 * wide));
    sum += sheet * (0.35 + 0.65 * smoothstep(0.2, 0.8, noise(vec2(h * 2.4 - t * 0.9, n * 9.0)))) * (0.85 - 0.2 * n);
  }
  return min(sum, 1.0) * smoothstep(0.0, 0.20, h) * pow(1.0 - h, 1.5) * steam.y;
}

void main() {
  vec2 at = uv - move * (texture2D(depth, uv).r - 0.4);
  at = uv - move * (texture2D(depth, at).r - 0.4);
  vec2 p = vec2(at.x, 1.0 - at.y) * SIZE;
  vec2 here = p;

  // Leaning: he turns about his hips, so the head goes furthest and the
  // hands stay on the keys. The back of the chair gives way a little.
  float up = clamp((790.0 - p.y) / 740.0, 0.0, 1.0) * smoothstep(880.0, 1000.0, p.x);
  p.x -= torso.x * up * mix(1.0, 0.45, smoothstep(1480.0, 1600.0, p.x)) * (1.0 - smoothstep(1620.0, 1720.0, p.x));
  p.y -= abs(torso.x) * 0.10 * up * (1.0 - smoothstep(1480.0, 1600.0, p.x));
  p.y += torso.y * bump(p, vec2(1105.0, 480.0), vec2(95.0, 105.0)) + torso.z * bump(p, vec2(1490.0, 490.0), vec2(105.0, 115.0));

  // Breathing: shoulders and head rise together.
  float him = smoothstep(900.0, 1020.0, p.x) * (1.0 - smoothstep(1490.0, 1550.0, p.x));
  p.y += body.x * him * (1.0 - smoothstep(520.0, 760.0, p.y));

  // The head turns like a ball: its middle moves more than its edge.
  float neck = (1.0 - smoothstep(392.0, 478.0, p.y)) * smoothstep(900.0, 1010.0, p.x);
  if (neck > 0.0) {
    vec2 n = (p - vec2(1236.0, 210.0)) / vec2(180.0, 225.0);
    float ball = sqrt(max(0.0, 1.0 - dot(n, n)));
    vec2 r = p - vec2(1290.0, 440.0);
    p -= (body.yz * (0.4 + 0.9 * ball) + vec2(-r.y, r.x) * body.w) * neck;
  }

  p.y += 5.0 * brow * (bump(p, vec2(1140.0, 190.0), vec2(34.0, 15.0)) + bump(p, vec2(1244.0, 184.0), vec2(50.0, 15.0)));

  // Hands. The other one is half behind the lid, whose edge stays still.
  float near = 1.0 - smoothstep(0.5, 1.0, length((p - vec2(1092.0, 800.0)) / vec2(155.0, 78.0)));
  p -= hand * near;
  p.x -= hand.x * 0.6 * (1.0 - near) * bump(p, vec2(1270.0, 800.0), vec2(95.0, 42.0)); // the sleeve follows
  p.y += 3.0 * taps.w * bump(p, vec2(1015.0, 700.0), vec2(60.0, 45.0));
  p.y += 8.0 * (taps.x * finger(p, vec2(989.0, 830.0)) + taps.y * finger(p, vec2(1012.0, 843.0)) + taps.z * finger(p, vec2(1046.0, 846.0)));
  float lidEdge = 905.0 + (p.y - 715.0) * 0.334;
  vec2 o = (p - vec2(962.0, 785.0)) / vec2(44.0, 50.0);
  p.y += 6.0 * taps.w * exp(-dot(o, o)) * smoothstep(lidEdge + 2.0, lidEdge + 18.0, p.x);

  p = eye(p, vec2(1128.0, 1175.0), vec4(230.72, -80.44, 204.98, -215.41), 101.37, vec4(232.19, 118.73, -289.64, 318.05), -137.87, vec2(1152.0, 236.5));
  p = eye(p, vec2(1223.0, 1281.0), vec4(230.26, -148.48, 376.97, -407.31), 167.68, vec4(232.22, 67.56, -177.92, 188.2), -90.61, vec2(1243.0, 227.0));

  vec2 q = vec2(p.x / SIZE.x, 1.0 - p.y / SIZE.y);
  vec4 c = texture2D(picture, q);
  // The light behind him stands to the right: it catches that side of his
  // hair and shoulders, where the picture ends, and only grazes the other.
  if (aura > 0.0) {
    float edge = 0.78 * (1.0 - texture2D(picture, q + vec2(8.0, 6.0) / SIZE).a) + 0.22 * (1.0 - texture2D(picture, q + vec2(-6.0, 5.0) / SIZE).a);
    c.rgb += c.a * edge * aura * vec3(0.50, 0.80, 0.74) * smoothstep(960.0, 1100.0, here.x) * (1.0 - smoothstep(330.0, 640.0, here.y));
  }

  // The screen lights him: face, shirt and hands, less with distance.
  // Only what the picture shows is lit, so nothing shines on the page.
  float far = length((here - vec2(975.0, 640.0)) / vec2(1.0, 1.15));
  float facing = mix(smoothstep(950.0, 1060.0, here.x), smoothstep(905.0, 925.0, here.x - (here.y - 715.0) * 0.334), smoothstep(520.0, 560.0, here.y));
  float lit = glow.x * facing * (1.0 - smoothstep(1330.0, 1480.0, here.x)) / (1.0 + far * far / 70000.0);
  lit *= mix(0.55, 1.0, steam.z) * (1.0 - smoothstep(842.0, 880.0, here.y) * smoothstep(1060.0, 1100.0, here.x));
  c.rgb += c.rgb * lit * vec3(0.71, 1.08, 1.16) + c.a * lit * vec3(0.0, 0.034, 0.036);

  // The SB on the lid.
  vec2 l = (here - vec2(715.0, 704.0)) / vec2(62.0, 42.0);
  vec2 ink = mix(vec2(0.45, 0.57), vec2(0.40, 0.50), steam.z); // how dark the letters are, and the lid
  float letter = (1.0 - smoothstep(ink.x, ink.y, dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)))) * (1.0 - smoothstep(0.95, 1.15, length(l)));
  c.rgb = mix(c.rgb, vec3(0.80, 1.0, 0.95), letter * glow.y) + c.a * glow.y * vec3(0.03, 0.12, 0.105) * exp(-0.9 * dot(l, l));

  float a = steamAt(here) * mix(0.90, 0.58, steam.z);
  gl_FragColor = vec4(min(c.rgb, vec3(c.a)) * (1.0 - a) + mix(vec3(1.0), vec3(0.84, 0.94, 0.93), steam.z) * a, c.a + a * (1.0 - c.a));
}`;

const load = (source) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = source;
});
const between = (low, high) => low + Math.random() * (high - low);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// What the shader is told. Exported so that a pose can be looked at.
export const pose = { move: [0, 0], body: [0, 0, 0, 0], eyes: [0, 0, 0], taps: [0, 0, 0, 0], hand: [0, 0], glow: [0, 0], steam: [0, 0, 0], brow: [0], torso: [0, 0, 0], aura: [0] };

/* ---------- The tiles ----------
   Each has a strip of 24 pictures in which it turns and its parts move.
   play() shows them once; the first and the last are the still tile. */
const FRAMES = 24;
const PLAY = { duration: 1350, easing: `steps(${FRAMES})` };

async function wakeTiles(box) {
  const tiles = (await Promise.all([...box.querySelectorAll(".tile")].map(async (tile) => {
    const still = tile.querySelector("img");
    const small = tile.offsetWidth * devicePixelRatio <= 130 ? "-small" : "";
    const source = still.src.replace("tile-", "move-").replace(".webp", `${small}.webp`);
    try { await (await load(source)).decode(); } catch { return null; }
    const move = document.createElement("span");
    move.className = "tile__move";
    move.setAttribute("aria-hidden", "true");
    const strip = document.createElement("img");
    strip.src = source;
    strip.alt = "";
    move.append(strip);
    still.after(move);
    const play = (knocked) => {
      if (tile.classList.contains("is-moving")) return;
      tile.classList.add("is-moving");
      // Knocked by the cube it gives way first; then it rises while it turns.
      move.animate([...(knocked ? [{ translate: "0 5%", offset: 0.07 }] : []), { translate: "0 -9%", offset: 0.35 }, { translate: "0 -9%", offset: 0.7 }], { duration: PLAY.duration, easing: "ease-in-out" });
      strip.animate([{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], PLAY).finished.catch(() => {}).then(() => tile.classList.remove("is-moving"));
    };
    tile.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse" && !reduce.matches) play(false); });
    return { tile, play };
  }))).filter(Boolean);
  return tiles;
}

/* The cube: one contribution, on its way from the laptop to a tile. */
async function makeCube(box) {
  const source = "images/studio/commit.webp";
  await load(source);
  const cube = document.createElement("span");
  cube.className = "commit";
  cube.setAttribute("aria-hidden", "true");
  const strip = document.createElement("img");
  strip.src = source;
  strip.alt = "";
  cube.append(strip);
  box.append(cube);
  return (tile, duration) => {
    const size = [box.offsetWidth, box.offsetHeight];
    const from = [0.37 * size[0], 0.505 * size[1]];                               // the top edge of the lid
    const to = [tile.offsetLeft, tile.offsetTop + tile.offsetWidth / 2];          // the middle of the tile
    const over = [(from[0] + to[0]) / 2 + 0.05 * size[0], Math.min(from[1], to[1]) - 0.02 * size[1]];
    const path = Array.from({ length: 17 }, (_, step) => {
      const s = step / 16;
      const at = [0, 1].map((axis) => (1 - s) ** 2 * from[axis] + 2 * s * (1 - s) * over[axis] + s * s * to[axis]);
      const scale = s < 0.25 ? 0.35 + 2.6 * s : s > 0.8 ? 1 - (s - 0.8) * 2.2 : 1;
      return { transform: `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`, opacity: s < 0.06 ? 0 : 1 };
    });
    strip.animate([{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }], { duration: duration / 3, iterations: 3, easing: "steps(12)" });
    return cube.animate(path, { duration, easing: "cubic-bezier(0.35, 0, 0.5, 1)" }).finished;
  };
}

/* ---------- The wall ----------
   His code stands on the wall behind him, in the light of the screen. Each
   program belongs to a tile, is real Java, and its answer is true: the
   numbers are read from the page. A phone has no room for a line of code
   beside him, so there he types the answer itself. */
const figure = (selector) => document.querySelector(selector)?.textContent.match(/[\d,]+/)?.[0];
const PROGRAMS = {
  terminal: () => ['System.out.println("Hello!");', "Hello!"],
  "#projects": () => ["projects.size();", figure('[data-filter="All"] .project-filter__count')],
  "#skills": () => ["skills.getFirst();", "Java"],
  "#fit": () => ['role.matches("Java");', "true"],
  "#activity": () => ["contributions.sum();", figure('[data-sync="github-total"]')],
};
const SHORT = ["Hello!", "Java", "SQL"];

function makeWall(scene) {
  const wall = document.createElement("div");
  wall.className = "wall";
  wall.setAttribute("aria-hidden", "true");
  const [line, answer] = ["code", "answer"].map((name) => {
    const part = document.createElement("p");
    part.className = `wall__${name}`;
    wall.append(part);
    return part;
  });
  scene.prepend(wall); // behind him
  let letters = [];
  return {
    // A new line, still dark. The letters have their places from the start.
    write(code) {
      let quoted = false;
      letters = [...code].map((sign) => {
        const letter = document.createElement("span");
        letter.textContent = sign;
        if (sign === '"') quoted = !quoted;
        if (quoted || sign === '"') letter.className = "is-text";
        return letter;
      });
      line.replaceChildren(...letters);
      answer.textContent = "";
      wall.classList.remove("is-gone");
    },
    key(count) {
      letters.slice(0, count).forEach((letter) => letter.classList.add("is-lit"));
      letters.forEach((letter, index) => letter.classList.toggle("is-last", index === count - 1));
    },
    say(text) { answer.textContent = text; },
    clear() { wall.classList.add("is-gone"); },
    get lines() { return getComputedStyle(line).display !== "none"; },
  };
}

export async function wakeDesk(scene) {
  const box = scene.parentElement.querySelector(".studio__tiles");
  const tiles = await wakeTiles(box);
  const hero = scene.closest(".hero");
  const studio = scene.closest(".studio");
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null; // no graphics chip: the processor would have to do it

  /* ---------- Drawing ---------- */
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = [gl.createTexture(), gl.createTexture()];
  const upload = (unit, image) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
      .forEach(([name, value]) => gl.texParameteri(gl.TEXTURE_2D, name, value));
  };
  const place = (name) => gl.getUniformLocation(program, name);
  gl.uniform1i(place("picture"), 0);
  gl.uniform1i(place("depth"), 1);
  const at = Object.fromEntries(Object.keys(pose).map((name) => [name, place(name)]));
  const draw = () => {
    for (const [name, values] of Object.entries(pose)) gl[`uniform${values.length}fv`](at[name], values);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  upload(1, await load("images/studio/scene-depth.webp"));

  // The size on screen, a little more for the zoom while scrolling, and never
  // more than the picture has.
  const fit = (picture) => {
    const scale = Math.min(1, (scene.offsetWidth * devicePixelRatio * 1.1) / picture.naturalWidth);
    const size = [picture.naturalWidth, picture.naturalHeight].map((side) => Math.round(side * scale));
    if (canvas.width === size[0] && canvas.height === size[1]) return;
    [canvas.width, canvas.height] = size;
    gl.viewport(0, 0, ...size);
  };

  // The picture of the theme on screen.
  const show = async () => {
    const image = [...scene.querySelectorAll(".studio__img")].find((img) => getComputedStyle(img).display !== "none");
    const picture = await load(image.currentSrc || image.src);
    fit(picture);
    upload(0, picture);
    draw();
  };
  await show();
  canvas.className = "studio__depth";
  canvas.setAttribute("aria-hidden", "true");
  scene.append(canvas);
  scene.classList.add("has-depth");

  /* ---------- What he does ---------- */
  const goal = { move: [0, 0], look: [0, 0] }; // where the pointer is, seen from him: -1 to 1
  let noticed = 0;       // until when he looks at the pointer
  let breathAt = 0;      // when this breath began
  let breathTime = 0;    // and how long it takes
  let blinkAt = 0;       // when the running or next blink starts
  let nextTap = 0;       // the next key
  let left = 0;          // keys left in this program
  let work = null;       // what he is typing: code, answer, tile
  let written = 0;       // how many programs so far
  // The body has weight: each part swings to its place and settles.
  const swing = { lean: [0, 0], nod: [0, 0], left: [0, 0], right: [0, 0] }; // place and speed
  const spring = (name, target, dt, pull, brake) => {
    const part = swing[name];
    for (let rest = dt; rest > 0; rest -= 8) {
      const t = Math.min(rest, 8) / 1000;
      part[1] += ((target - part[0]) * pull - part[1] * brake) * t;
      part[0] += part[1] * t;
    }
    return part[0];
  };
  let ranAt = -1e5;      // when he last ran his code
  let runs = 0;          // how often, since the last touch
  let order = [];        // the tiles still to come
  let watch = [0, 0];    // where he looks: at the tile, or at you
  let watching = 0;      // until when
  const taps = [0, 0, 0, 0]; // when each finger last went for a key

  let slow = 0;          // pictures that came too late
  let tired = false;     // this browser cannot keep up: he sits still
  let rests = 0;         // how often that happened

  const sendCube = await makeCube(box).catch(() => null);
  pose.steam[2] = document.body.classList.contains("dark") ? 1 : 0;
  const wall = makeWall(scene);
  const halo = document.createElement("div");
  halo.className = "aura";
  halo.setAttribute("aria-hidden", "true");
  scene.prepend(halo); // behind him and his code
  const lampless = !studio.querySelector("[data-spot-lamp]")?.offsetParent;

  // The next program. Every round of the tiles starts with "Hello!".
  const nameOf = ({ tile }) => tile.getAttribute("href") || "terminal";
  const begin = () => {
    if (!order.length) order = [...tiles].sort((a, b) => (nameOf(b) === "terminal") - (nameOf(a) === "terminal") || Math.random() - 0.5);
    const next = order.find((one) => one === order[0] && nameOf(one) === "terminal") || order.find(({ tile }) => !tile.matches(":hover, .is-moving")) || order[0];
    order = order.filter((one) => one !== next);
    let [code, answer] = PROGRAMS[next ? nameOf(next) : "terminal"]?.() || PROGRAMS.terminal();
    if (!wall.lines) code = answer = SHORT[written % SHORT.length];
    written += 1;
    work = { code, answer: answer || "", next, hello: answer === "Hello!", lines: wall.lines };
    left = code.length;
    wall.write(wall.lines ? code : "");
  };

  // The code runs: light, the answer, a cube, and the tile it lands in.
  const run = async (now) => {
    if (!work) begin();
    const { code, answer, next, hello } = work;
    work = null;
    ranAt = now;
    runs += 1;
    left = 0;
    // After every other program, beginning with "Hello!", he takes a moment.
    auraAt = written % 2 ? now + 2600 : -1e5;
    nextTap = written % 2 ? auraAt + AURA + between(300, 700) : now + between(3300, 4200);
    wall.key(code.length);
    wall.say(answer);
    setTimeout(() => { if (!work) wall.clear(); }, written % 2 ? 2500 : 2900);
    watch = [0, -0.25]; // you
    watching = now + 2500;
    greeting = hello;
    if (!next || !sendCube) return;
    const { tile, play } = next;
    if (!hello) watch = [clamp((tile.offsetLeft / box.offsetWidth - 0.634) / 0.34, -1, 1), clamp(((tile.offsetTop + tile.offsetWidth / 2) / box.offsetHeight - 0.225) / 0.3, -1, 1)];
    await sendCube(tile, 820).catch(() => {});
    if (visible()) play(true);
  };
  let greeting = false;
  /* His moment: not only a coder. He leans back with his chin up, looks away
     and turns to you, and the light rises behind him. */
  const AURA = 3600;
  let auraAt = -1e5;
  const drop = () => { work = null; left = 0; auraAt = -1e5; wall.clear(); halo.classList.remove("is-on"); }; // half a line does not stay there

  const working = () => !tired && !(lampless && runs >= 4) && !studio.classList.contains("is-lamp-off") && !root.classList.contains("lights-off");
  const visible = () => !document.hidden && window.scrollY < window.innerHeight * 0.9 && !document.querySelector("dialog[open]") && !reduce.matches;

  const press = (now, finger) => {
    taps[finger] = now;
    // The hand follows its fingers a little.
    handGoal = [between(-6, 6), between(-2, 2)];
    // and every key goes through the shoulder of its arm, and the head.
    swing[finger === 3 ? "left" : "right"][1] -= 42;
    swing.nod[1] += 26;
  };
  let handGoal = [0, 0];
  const look = [0, 0]; // the head's part in looking

  function live(now, dt) {
    const on = working();
    if (!on && (work || auraAt > 0)) drop();
    const towards = (value, target, time) => value + (target - value) * (1 - Math.exp(-dt / time));

    // Depth follows the pointer even when the lamp is off.
    pose.move = pose.move.map((value, axis) => towards(value, goal.move[axis], 180));

    // Breathing: in a little faster than out, and no two breaths equally long.
    if (now - breathAt > breathTime) { breathAt = now; breathTime = between(3600, 5400); }
    const breath = (now - breathAt) / breathTime;
    const chest = breath < 0.42 ? 0.5 - 0.5 * Math.cos((breath / 0.42) * Math.PI) : 0.5 + 0.5 * Math.cos(((breath - 0.42) / 0.58) * Math.PI);
    pose.body[0] = towards(pose.body[0], on ? chest * 5 : 0, 120);

    // Looking: the eyes go first, the head follows.
    // While he types, his eyes follow the line on the screen.
    const typing = on && work && left > 0;
    const moment = now - auraAt;
    const shining = on && moment > 0 && moment < AURA;
    const lit = shining && moment < AURA - 700;
    if (halo.classList.contains("is-on") !== lit) halo.classList.toggle("is-on", lit);
    pose.aura[0] = towards(pose.aura[0], lit ? 1 : 0, 260);
    if (!lit && pose.aura[0] < 0.004) pose.aura[0] = 0; // nothing to work out while it is dark
    const [lookX, lookY] = !on ? [0, 0] : now < noticed ? goal.look : now > ranAt + 160 && now < watching ? watch
      : shining ? (moment < 950 ? [0.9, -0.5] : [-0.15, -0.5])
      : typing ? [-0.62 + 0.42 * (1 - left / work.code.length), 0.62] : [0, 0];
    pose.brow[0] = towards(pose.brow[0], on && (now > ranAt + 300 && now < watching - 700 || shining && moment > 1250) ? 1 : 0, 130);
    pose.eyes[0] = towards(pose.eyes[0], lookX * (lookX > 0 ? 9 : 4), 55);
    pose.eyes[1] = towards(pose.eyes[1], lookY * 4, 55);
    look[0] = towards(look[0], lookX * 15, shining ? 330 : 240); // slower: he takes his time
    look[1] = towards(look[1], lookY * (lookY < 0 ? 4 : 8), 240); // up less: a neck does not stretch

    // The body. Typing: head down, shoulders at work. The code runs: he looks
    // up and leans back. "Hello!": one nod, to you.
    const ran = now - ranAt;
    const nods = typing && now > noticed ? 9 : on && greeting && ran > 620 && ran < 1160 ? 17 * Math.sin(((ran - 620) / 540) * Math.PI) ** 2 : 0;
    const lean = !on ? 0 : ran < 2700 || shining ? 34 : (scene.offsetWidth > 700 ? -8 : 4) + Math.max(0, lookX) * 12; // no further in: his hair would touch a tile's label
    pose.torso[0] = spring("lean", lean, dt, 52, 8.5);
    pose.torso[1] = spring("left", typing ? 5 : 0, dt, 130, 15);
    pose.torso[2] = spring("right", typing ? 5 : 0, dt, 130, 15);
    pose.body[1] = look[0];
    pose.body[2] = Math.max(-5, look[1] + spring("nod", nods, dt, 230, 19));
    pose.body[3] = towards(pose.body[3], shining && moment > 950 ? -0.035 : lookX * 0.018, 320);

    // Blinking: 70ms down, 110ms up, at no regular time.
    const since = now - blinkAt;
    if (since > 210) { blinkAt = now + (Math.random() < 0.15 ? 120 : between(2200, 6000)); pose.eyes[2] = 0; }
    else pose.eyes[2] = !on || since < 0 ? 0 : since < 70 ? since / 70 : since < 100 ? 1 : Math.max(0, 1 - (since - 100) / 110);

    // Typing: one key, one letter on the wall. A short stop, then he runs it.
    if (on && now > nextTap) {
      // The phone was turned while he typed: a line of code may have no room
      // now, so he starts again with what fits.
      if (work && work.lines !== wall.lines) { drop(); written -= 1; }
      if (!work) begin();
      if (left > 0) {
        press(now, Math.floor(Math.random() * 4));
        left -= 1;
        const typed = work.code.length - left;
        if (wall.lines) wall.key(typed); else wall.say(work.code.slice(0, typed));
        nextTap = now + (left ? between(...(work.code.length > 8 ? [70, 150] : [190, 330])) : 420);
      } else {
        press(now, 0); // Enter
        run(now);
      }
    }
    pose.taps = taps.map((start) => { const t = (now - start) / 170; return on && t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0; });
    pose.hand = pose.hand.map((value, axis) => towards(value, on ? handGoal[axis] : 0, 110));

    // The screen: a little light while he types, more when the code runs.
    pose.glow[0] = towards(pose.glow[0], !on ? 0 : ran < 1100 ? 1 : 0.32, ran < 1100 ? 90 : 420);
    pose.glow[1] = towards(pose.glow[1], on && ran < 1500 ? 1 : 0, ran < 1500 ? 110 : 500);

    // The coffee steams. Its time starts again after an hour, for weak graphics chips.
    pose.steam[0] = (pose.steam[0] + dt / 1000) % 3600;
    pose.steam[1] = towards(pose.steam[1], on ? 1 : 0, on ? 500 : 160);

    const still = Math.abs(pose.move[0] - goal.move[0]) + Math.abs(pose.move[1] - goal.move[1]) < 0.0002
      && Math.abs(pose.body[0]) + Math.abs(pose.body[1]) + Math.abs(pose.hand[0]) + pose.glow[0] + pose.glow[1] + pose.aura[0] + pose.steam[1] + Math.abs(pose.torso[0]) + Math.abs(swing.lean[1]) < 0.05;
    return on || !still;
  }

  /* ---------- One loop, and only while it can be seen ---------- */
  let frame = 0;
  let last = 0;
  const step = (now) => {
    frame = 0;
    if (!visible()) return;
    const moving = now < noticed - 1100; // every frame after the pointer, else 30 a second
    if (moving || now - last > 30) {
      // A jerky person is worse than a still one: under about 15 pictures a
      // second for a few seconds, he comes to rest. The computer may only have
      // been busy, so he tries again, three times, after a longer rest each time.
      // The short fade to rest does not count: dimming the scene is slow in itself.
      if (working()) slow = Math.max(0, slow + (now - last > 62 ? 1 : -1));
      if (slow > 40) {
        tired = true;
        slow = 0;
        goal.move = [0, 0];
        rests += 1;
        if (rests <= 3) setTimeout(() => { tired = false; wake(); }, rests * 15000);
      }
      const more = live(now, clamp(now - last, 0, 100));
      last = now;
      draw();
      if (!more) return;
    }
    frame = requestAnimationFrame(step);
  };
  const wake = () => { if (!frame && visible()) { last = performance.now(); frame = requestAnimationFrame(step); } };

  const notice = (event) => {
    if (tired) return;
    const box = scene.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width * 0.634);
    const dy = event.clientY - (box.top + box.height * 0.225);
    goal.look = [clamp(dx / (window.innerWidth * 0.42), -1, 1), clamp(dy / (window.innerHeight * 0.55), -1, 1)];
    noticed = performance.now() + 1500;
    runs = 0;
    if (fine.matches) goal.move = [(event.clientX / window.innerWidth - 0.5) * 0.034, (0.5 - event.clientY / window.innerHeight) * 0.026];
    wake();
  };
  hero.addEventListener("pointermove", notice, { passive: true });
  hero.addEventListener("pointerdown", notice, { passive: true });
  scene.addEventListener("pointerdown", () => { const now = performance.now(); if (working() && now - ranAt > 2400) run(now); });
  hero.addEventListener("pointerleave", () => { goal.move = [0, 0]; noticed = 0; wake(); });
  hero.addEventListener("input", (event) => {
    if (tired || !event.target.matches(".term__input")) return;
    nextTap = performance.now() + 1200; // his own typing waits for yours
    press(performance.now(), Math.floor(Math.random() * 4));
    wake();
  });

  let resized = 0;
  window.addEventListener("resize", () => { clearTimeout(resized); resized = setTimeout(() => show().then(wake).catch(() => {}), 200); });
  window.addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("close", wake, true); // a case study was closed
  new MutationObserver(wake).observe(studio, { attributeFilter: ["class"] });
  new MutationObserver(wake).observe(root, { attributeFilter: ["class"] });
  new MutationObserver(() => show().then(() => { pose.steam[2] = document.body.classList.contains("dark") ? 1 : 0; }).catch(() => {})).observe(document.body, { attributeFilter: ["class"] });
  reduce.addEventListener("change", () => {
    if (!reduce.matches) { wake(); return; }
    drop();
    for (const values of [...Object.values(pose), ...Object.values(swing), look]) values.fill(0);
    draw();
  });
  canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(frame); canvas.remove(); scene.classList.remove("has-depth"); });
  wake();
  return { draw, show, visible };
}
