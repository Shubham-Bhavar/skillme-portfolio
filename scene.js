/* =========================================================
   Shubham Bhavar — the hero stage (Three.js)

   A real 3D stage behind the hero portrait: a pool of dark floor
   that fades out into the page itself, a low plinth under the portrait with a
   thin teal edge, a neutral key light from the front left and a
   teal back light that rims the plinth and lights the floor
   behind it. When the page names a rigged
   model (data-avatar on the canvas), avatar.js stands it on the
   plinth (see Avatar below).

   Only where it is worth its cost:
   - desktop width (64rem+) with a mouse or trackpad,
   - WebGL 2 available and the visitor not saving data.
   The head script in index.html loads this file only on desktop
   with a mouse or trackpad, so phones and tablets download
   neither it nor Three.js.

   Cheap to run:
   - Three.js is loaded only after the page has finished loading
     and the browser is idle.
   - There is no constant render loop: a frame is drawn when
     something changes (size, pointer, the avatar's entrance or
     head turn) and the loop stops as soon as everything has
     settled. The avatar's entrance plays once per visit.
   - The avatar is skipped (the photo stays) when WebGL runs in
     software, where its animation would slow the whole page.
   - Nothing is drawn while the hero is off screen.
   - With reduced motion, one still frame is drawn and the
     camera never moves.
   ========================================================= */

const host = document.querySelector(".hero__canvas");
const hero = document.querySelector(".hero");
const portrait = document.querySelector(".hero__media");

const desktopQuery = window.matchMedia("(min-width: 64rem) and (hover: hover) and (pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Only asks whether the browser knows WebGL 2. Creating a test
// context here would cost a whole second context at page load (very
// slow on some machines); if WebGL 2 turns out to be unavailable,
// creating the renderer fails later and the CSS light stays.
function wantsStage() {
  return Boolean(host && hero && portrait)
    && desktopQuery.matches
    && !navigator.connection?.saveData
    && "WebGL2RenderingContext" in window;
}

// Wait for the page to finish loading, then for an idle moment.
function whenIdle() {
  return new Promise((resolve) => {
    const idle = () => (window.requestIdleCallback
      ? window.requestIdleCallback(resolve, { timeout: 1500 })
      : setTimeout(resolve, 200));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });
}

let started = false;

async function start() {
  if (started || !wantsStage()) return;
  started = true;

  await whenIdle();
  try {
    const THREE = await import("./vendor/three/three.module.min.js");
    buildStage(THREE);
  } catch (error) {
    // The CSS light stays as the background; nothing else changes.
    started = false;
  }
}

// A soft round mask: opaque in the middle, clear at the edge.
function radialFade(THREE) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.4, "#999");
  gradient.addColorStop(1, "#000");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function buildStage(THREE) {
  /* ---------- Renderer and camera ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // No tone mapping: colours stay as written in the palette.
  renderer.toneMapping = THREE.NoToneMapping;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const PAGE = 0x0b0d12;                       // --color-bg
  scene.fog = new THREE.Fog(PAGE, 10, 24);     // the far floor dims to the page colour

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const CAMERA_REST = new THREE.Vector3(0, 2.1, 11);
  const LOOK_AT = new THREE.Vector3(0, 1.1, 0);
  camera.position.copy(CAMERA_REST);
  camera.lookAt(LOOK_AT);

  /* ---------- Floor and plinth ----------
     The canvas is transparent. The floor is a round pool whose
     edge fades to nothing, so around it the page's own colour
     shows through and the stage has no edge anywhere. */
  const stage = new THREE.Group();             // floor, plinth and lights move together
  scene.add(stage);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshStandardMaterial({
      color: 0x10141d,
      roughness: 0.78,
      metalness: 0.12,
      alphaMap: radialFade(THREE),
      transparent: true,
      depthWrite: false,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  stage.add(floor);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.42, 0.12, 96),
    new THREE.MeshStandardMaterial({ color: 0x151b26, roughness: 0.45, metalness: 0.35 })
  );
  plinth.position.y = 0.06;
  stage.add(plinth);

  // The thin teal edge: unlit, so it stays exactly #42E8C5.
  const edge = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.01, 8, 192),
    new THREE.MeshBasicMaterial({ color: 0x42e8c5, toneMapped: false })
  );
  edge.rotation.x = Math.PI / 2;
  edge.position.y = 0.121;
  stage.add(edge);

  /* ---------- Light ---------- */
  scene.add(new THREE.HemisphereLight(0xa9b6cc, 0x05070a, 0.25));

  const key = new THREE.SpotLight(0xf4f4f5, 70, 0, 0.42, 0.9, 2);
  key.position.set(-4, 7, 6);
  key.target = plinth;
  stage.add(key);

  const rim = new THREE.SpotLight(0x42e8c5, 110, 0, 0.42, 1, 2);
  rim.position.set(1.2, 5.5, -4.5);
  rim.target = plinth;
  stage.add(rim);

  /* ---------- Avatar ----------
     Only when the page names a model (data-avatar on the canvas).
     The stage is drawn first; the model (avatar.js) arrives later,
     stands on the plinth, lit by `key` and rimmed by `rim`. On
     the first visit of a browser session it makes an entrance
     (about 3 s); later in the same session it is simply there.
     If it fails to load, or the browser has no usable GPU, the
     photo simply stays. */
  let avatar = null;
  let disposed = false;
  const avatarUrl = host.dataset.avatar;
  const ENTRANCE_KEY = "sb-avatar-entrance-seen";
  let entranceSeen = false;
  try {
    entranceSeen = sessionStorage.getItem(ENTRANCE_KEY) === "1";
  } catch {
    // Storage blocked: the entrance simply plays.
  }

  // A browser drawing WebGL in software (no usable GPU: some virtual
  // machines, remote desktops, blocked drivers) could not animate the
  // avatar without slowing the whole page, so it keeps the photo.
  const gl = renderer.getContext();
  const gpuInfo = gl.getExtension("WEBGL_debug_renderer_info");
  const gpuName = String(gl.getParameter(gpuInfo ? gpuInfo.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  const softwareGL = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpuName);

  if (avatarUrl && softwareGL) {
    host.dataset.avatarState = "skipped";
  } else if (avatarUrl) {
    host.dataset.avatarState = "loading";
    import("./avatar.js")
      .then(({ loadAvatar }) => loadAvatar(THREE, { url: avatarUrl, stage, reducedMotion, entrance: !entranceSeen }))
      .then(async (loaded) => {
        await loaded.prepare(renderer, camera, scene);
        if (disposed) {
          loaded.dispose();
          return;
        }
        avatar = loaded;
        avatarMoving = loaded.entrance;
        if (loaded.entrance) {
          try {
            sessionStorage.setItem(ENTRANCE_KEY, "1");
          } catch {
            // Storage blocked: it plays again on the next page load.
          }
        }
        host.dataset.avatarState = "ready";
        host.removeAttribute("aria-hidden");
        host.setAttribute("role", "img");
        host.setAttribute("aria-label", "3D model of Shubham Bhavar standing on a stage");
        hero.classList.add("has-avatar");
        requestDraw();
      })
      .catch(() => {
        host.dataset.avatarState = "failed";
      });
  }

  /* ---------- Fit the stage under the portrait ----------
     The plinth is placed on the floor exactly below the centre
     of the portrait, by casting a ray from the camera through
     that point on screen. */
  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();

  function placeStage() {
    const box = host.getBoundingClientRect();
    const target = portrait.getBoundingClientRect();
    if (!box.width || !box.height) return;

    const x = ((target.left + target.width / 2 - box.left) / box.width) * 2 - 1;
    const y = -(((target.bottom - box.top) / box.height) * 2 - 1);

    camera.position.copy(CAMERA_REST);
    camera.lookAt(LOOK_AT);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
    if (raycaster.ray.intersectPlane(floorPlane, hit)) {
      stage.position.set(hit.x, 0, Math.max(hit.z - 0.6, -3));
    }
  }

  /* ---------- Drawing on demand ---------- */
  let width = 0;
  let height = 0;
  let onScreen = true;
  let frame = 0;
  let renders = 0;
  const pointer = { x: 0, y: 0 };            // where the camera is heading (-1 … 1)
  const eased = { x: 0, y: 0 };              // where it is now
  let avatarMoving = false;

  function draw() {
    if (!width || !height || !onScreen) return;
    camera.position.set(
      CAMERA_REST.x + eased.x * 0.45,
      CAMERA_REST.y - eased.y * 0.25,
      CAMERA_REST.z
    );
    camera.lookAt(LOOK_AT);
    renderer.render(scene, camera);
    renders += 1;
    host.dataset.renders = String(renders);  // lets the tests see that drawing stops
    if (avatar?.animated) {
      const { blinks, yaw, entrance } = avatar.stats;
      host.dataset.avatarStats = `${blinks} ${yaw.toFixed(3)} ${entrance.toFixed(3)}`;
    }
    if (!host.classList.contains("is-ready")) host.classList.add("is-ready");
  }

  // Time-based easing: the camera covers ~95% of the way in
  // about 0.6s whatever the frame rate, and stops when close.
  let last = 0;
  function tick(now) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    last = now;
    const k = 1 - Math.exp(-dt * 5);
    eased.x += (pointer.x - eased.x) * k;
    eased.y += (pointer.y - eased.y) * k;
    const settled = Math.abs(pointer.x - eased.x) < 0.004 && Math.abs(pointer.y - eased.y) < 0.004;
    if (settled) {
      eased.x = pointer.x;
      eased.y = pointer.y;
    }
    if (avatar) avatarMoving = avatar.update(dt, pointer);
    draw();
    const keepGoing = !settled || avatarMoving;
    if (keepGoing && onScreen) frame = requestAnimationFrame(tick);
    else last = 0;
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const box = host.getBoundingClientRect();
    width = Math.round(box.width);
    height = Math.round(box.height);
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    placeStage();
    requestDraw();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) requestDraw();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  visibility.observe(hero);

  // The camera drifts a little with the pointer, the same way
  // the portrait turns towards it (animations.js).
  const onPointerMove = (event) => {
    if (reducedMotion.matches) return;
    const box = hero.getBoundingClientRect();
    pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1;
    requestDraw();
  };
  const onPointerLeave = () => {
    pointer.x = 0;
    pointer.y = 0;
    requestDraw();
  };
  hero.addEventListener("pointermove", onPointerMove);
  hero.addEventListener("pointerleave", onPointerLeave);

  /* ---------- Clean-up ----------
     When the page is really closed (not kept in the back/forward
     cache), everything the GPU holds is released: geometries,
     materials, the texture and the WebGL context itself. */
  function dispose() {
    disposed = true;
    avatar?.dispose();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    resizeObserver.disconnect();
    visibility.disconnect();
    hero.removeEventListener("pointermove", onPointerMove);
    hero.removeEventListener("pointerleave", onPointerLeave);
    const release = (object) => {
      object.geometry?.dispose();
      object.skeleton?.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        if (!material) return;
        Object.values(material).forEach((value) => value?.isTexture && value.dispose());
        material.dispose();
      });
    };
    scene.traverse(release);
    avatar?.model.traverse(release);
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    host.classList.remove("is-ready");
    host.dataset.renders = "disposed";
    started = false;
  }

  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) dispose();
  }, { once: true });

  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    host.classList.remove("is-ready");
  });

  resize();
}

start();

// Opened on a small screen and widened later: build it then.
desktopQuery.addEventListener("change", () => {
  if (desktopQuery.matches) start();
});
