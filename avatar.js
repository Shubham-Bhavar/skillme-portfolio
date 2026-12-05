/* =========================================================
   Shubham Bhavar — the 3D avatar on the hero stage

   Loaded by scene.js only when the hero canvas names a model
   (data-avatar="assets/avatar.glb"), so desktops without a model
   and every phone or tablet download nothing from here.

   What it does with any humanoid glTF (Mixamo, Avaturn, VRM or
   ARKit-style bone names):
   - stands the model on the plinth, scaled to a fixed height,
     turned a little towards the hero text;
   - lowers T-posed arms to a relaxed stance;
   - entrance, once per visit: a teal ring closes in from the edge
     of the plinth and rises, building the model from the feet up
     while it turns towards the hero text, then it blinks once and
     stands still (about 3 s). Nothing loops after that;
   - turns the head a few degrees towards the pointer, within
     limits, and eases back when the pointer leaves; drawn only
     while the head is actually moving;
   - with reduced motion: no entrance and no head turns, the model
     is drawn once, standing still.
   ========================================================= */

import { GLTFLoader } from "./vendor/three/addons/GLTFLoader.js";

const HEIGHT = 2.75;            // world units, plinth top to the crown
const TURN = -0.2;              // a three-quarter turn towards the hero text, like the photo card
const PLINTH_TOP = 0.12;
const HEAD_YAW = 0.32;          // radians at the edge of the hero
const HEAD_PITCH = 0.12;

// "mixamorig:LeftArm", "J_Bip_L_UpperArm", "Armature|Head" … → "leftarm", "lupperarm", "head"
function boneKey(name) {
  return name.toLowerCase()
    .replace(/^.*[:|]/, "")
    .replace(/^(mixamorig|j_bip_|def[-_]|bip01[_ ]?)/, "")
    .replace(/[^a-z0-9]/g, "");
}

function findBone(bones, ...keys) {
  for (const key of keys) {
    const bone = bones.find((b) => boneKey(b.name) === key);
    if (bone) return bone;
  }
  return null;
}

const BLINK_LEFT = ["eyeblinkleft", "eyeblinkl", "blinkleft", "blinkl", "eyecloseleft", "eyeclosel"];
const BLINK_RIGHT = ["eyeblinkright", "eyeblinkr", "blinkright", "blinkr", "eyecloseright", "eyecloser"];
const BLINK_BOTH = ["blink", "eyeblink", "eyesclosed", "blinkboth"];

function findBlinkTargets(root) {
  const targets = [];
  root.traverse((object) => {
    const dict = object.morphTargetDictionary;
    if (!dict || !object.morphTargetInfluences) return;
    for (const [name, index] of Object.entries(dict)) {
      const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (BLINK_LEFT.includes(key) || BLINK_RIGHT.includes(key) || BLINK_BOTH.includes(key)) {
        targets.push({ mesh: object, index });
      }
    }
  });
  return targets;
}

const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

// The entrance, in seconds from its start.
const RING_CLOSE = [0, 0.45];     // the ring closes in from the plinth's edge
const BUILD = [0.3, 2.1];         // it rises; the model appears below it
const SPIN = [0, 2.4];            // the model turns to face the hero text
const RING_FADE = [1.8, 2.25];
const BLINK_AT = 2.75;
const ENTRANCE_END = 3.1;

export async function loadAvatar(THREE, { url, stage, reducedMotion, entrance: wantsEntrance = false }) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;

  const bones = [];
  model.traverse((object) => {
    if (object.isBone) bones.push(object);
    if (object.isMesh) {
      // Skinned bounds follow the bind pose, not the animated one.
      if (object.isSkinnedMesh) object.frustumCulled = false;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        if (material.map) material.map.anisotropy = 4;
      });
    }
  });
  if (!bones.length) throw new Error("avatar: no skeleton in " + url);

  /* ---------- Stand it on the plinth ---------- */
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const scale = HEIGHT / (size.y || 1);
  model.scale.setScalar(scale);
  const centre = box.getCenter(new THREE.Vector3());
  model.position.set(-centre.x * scale, PLINTH_TOP - box.min.y * scale, -centre.z * scale);
  model.updateMatrixWorld(true);

  const bone = {
    spine: findBone(bones, "spine", "spine01", "lowerchest"),
    chest: findBone(bones, "spine2", "upperchest", "chest", "spine1", "spine02"),
    neck: findBone(bones, "neck", "neck01"),
    head: findBone(bones, "head"),
    armL: findBone(bones, "leftarm", "lupperarm", "upperarml", "leftupperarm"),
    foreL: findBone(bones, "leftforearm", "llowerarm", "lowerarml", "leftlowerarm"),
    armR: findBone(bones, "rightarm", "rupperarm", "upperarmr", "rightupperarm"),
    foreR: findBone(bones, "rightforearm", "rlowerarm", "lowerarmr", "rightlowerarm"),
  };

  /* ---------- Relax a T-pose ----------
     Each upper arm is turned, in world space, so it points down
     and slightly out from the body, whatever the rig's own axes. */
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const parentQ = new THREE.Quaternion();
  const boneQ = new THREE.Quaternion();

  function pointArm(upper, lower, side) {
    if (!upper || !lower) return;
    upper.getWorldPosition(v1);
    lower.getWorldPosition(v2);
    const now = v2.sub(v1).normalize();
    if (now.y < -0.8) return;                               // already down
    const out = Math.sin(0.2) * side;                       // about 11° away from the body
    const want = new THREE.Vector3(out, -Math.cos(0.2), 0).normalize();
    q.setFromUnitVectors(now, want);                        // world-space turn
    upper.parent.getWorldQuaternion(parentQ);
    upper.getWorldQuaternion(boneQ);
    upper.quaternion.copy(parentQ.clone().invert().multiply(q).multiply(boneQ));
    upper.updateMatrixWorld(true);
  }
  // Model space: +x is the avatar's left when it faces the camera.
  bone.armL?.getWorldPosition(v1);
  const leftSide = bone.armL && v1.x > model.position.x ? 1 : -1;
  pointArm(bone.armL, bone.foreL, leftSide);
  pointArm(bone.armR, bone.foreR, -leftSide);
  model.rotation.y = TURN;
  model.updateMatrixWorld(true);

  /* ---------- Entrance ---------- */
  const animated = !reducedMotion.matches;
  const entrance = animated && wantsEntrance;
  const blinks = findBlinkTargets(model);

  // The model is cut off above a level that rises from the plinth
  // to the crown; the ring marks the cut. Both exist only for the
  // entrance, and are set before the shaders are compiled, so the
  // first frame needs no extra compile.
  const cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), PLINTH_TOP);
  const TOP = PLINTH_TOP + HEIGHT + 0.06;
  const SPIN_FROM = TURN - 0.55;
  let ring = null;
  if (entrance) {
    model.traverse((object) => {
      if (!object.isMesh) return;
      [].concat(object.material).forEach((material) => { material.clippingPlanes = [cut]; });
    });
    ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.012, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0x42e8c5, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = PLINTH_TOP + 0.005;
    ring.scale.setScalar(1.36);
    model.rotation.y = SPIN_FROM;
  }

  // Offsets are given in world space and turned into each bone's
  // own space from its rest pose, so any rig's axes work.
  const rest = new Map();
  for (const b of [bone.spine, bone.chest, bone.neck, bone.head]) {
    if (!b) continue;
    rest.set(b, { local: b.quaternion.clone(), parent: b.parent.getWorldQuaternion(new THREE.Quaternion()) });
  }
  const euler = new THREE.Euler();
  const offset = new THREE.Quaternion();
  function turn(b, x, y) {
    const r = rest.get(b);
    if (!r) return;
    offset.setFromEuler(euler.set(x, y, 0, "YXZ"));
    b.quaternion.copy(r.parent).invert().multiply(offset).multiply(r.parent).multiply(r.local);
  }

  const look = { x: 0, y: 0 };
  const stats = { blinks: 0, yaw: 0, entrance: entrance ? 0 : 1 };   // read by scene.js for the tests
  let time = 0;
  let entering = entrance;
  let moving = entrance;

  function setBlink(amount) {
    blinks.forEach(({ mesh, index }) => { mesh.morphTargetInfluences[index] = amount; });
  }

  function finishEntrance() {
    entering = false;
    stats.entrance = 1;
    cut.constant = 1e3;                      // nothing is cut any more (no recompile)
    model.rotation.y = TURN;
    setBlink(0);
    if (ring) {
      ring.removeFromParent();
      ring.geometry.dispose();
      ring.material.dispose();
      ring = null;
    }
  }

  function playEntrance(dt) {
    time += dt;
    const t = time;
    if (ring) {
      const close = easeOut(clamp01((t - RING_CLOSE[0]) / (RING_CLOSE[1] - RING_CLOSE[0])));
      ring.scale.setScalar(1.36 + (0.62 - 1.36) * close);
      const fade = clamp01((t - RING_FADE[0]) / (RING_FADE[1] - RING_FADE[0]));
      ring.material.opacity = Math.min(close * 1.4, 1) * (1 - fade);
    }
    const build = easeInOut(clamp01((t - BUILD[0]) / (BUILD[1] - BUILD[0])));
    cut.constant = PLINTH_TOP + (TOP - PLINTH_TOP) * build;
    if (ring) ring.position.y = cut.constant + 0.005;
    model.rotation.y = SPIN_FROM + (TURN - SPIN_FROM) * easeOut(clamp01((t - SPIN[0]) / (SPIN[1] - SPIN[0])));

    // One blink, about 160 ms closed-and-open, once it stands.
    if (blinks.length) {
      const b = (t - BLINK_AT) / 0.16;
      setBlink(b > 0 && b < 1 ? (b < 0.5 ? b * 2 : 2 - b * 2) : 0);
      if (b >= 1 && stats.blinks === 0) stats.blinks = 1;
    }
    stats.entrance = Math.min(t / ENTRANCE_END, 1);
    if (t >= ENTRANCE_END) finishEntrance();
  }

  // Returns true while something still moves, so scene.js knows
  // whether to draw another frame.
  function update(dt, pointer) {
    if (!animated) return false;
    if (entering) playEntrance(dt);

    // Head: eased towards the pointer, a little slower than the camera.
    const k = 1 - Math.exp(-dt * 3.5);
    look.x += (pointer.x - look.x) * k;
    look.y += (pointer.y - look.y) * k;
    const still = Math.abs(pointer.x - look.x) < 0.002 && Math.abs(pointer.y - look.y) < 0.002;
    if (still) {
      look.x = pointer.x;
      look.y = pointer.y;
    }
    const yaw = look.x * HEAD_YAW;
    const pitch = look.y * HEAD_PITCH;
    stats.yaw = yaw;
    turn(bone.neck, pitch * 0.35, yaw * 0.35);
    turn(bone.head, pitch * 0.65, yaw * 0.65);

    moving = entering || !still;
    return moving;
  }

  /* ---------- Onto the stage without a stall ----------
     Drawn straight away, the first frame would compile every
     shader, upload every texture and set up every mesh for the
     GPU at once: one frame of more than a second on a laptop.
     Instead, while the model waits on a render layer the stage
     camera does not see (layer 1):
     1. every shader starts compiling in the background;
     2. textures upload one per frame;
     3. each mesh is drawn once on the canvas with writes off,
        one per frame, so its first real draw costs little.
     Then it moves to layer 0 and appears whole. */
  const WAITING = 1;
  const meshes = [];
  model.traverse((object) => {
    if (object.isMesh) meshes.push(object);
    object.layers.set(WAITING);
  });
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

  async function prepare(renderer, camera, scene) {
    if (entrance) {
      renderer.localClippingEnabled = true;
      stage.add(ring);
      ring.layers.set(WAITING);
      meshes.push(ring);
    }
    stage.add(model);
    const warm = camera.clone();
    warm.layers.enable(WAITING);                 // sees the stage and the waiting model
    await renderer.compileAsync(scene, warm);

    const textures = new Set();
    meshes.forEach((mesh) => [].concat(mesh.material).forEach((material) => {
      Object.values(material).forEach((value) => value?.isTexture && textures.add(value));
    }));
    for (const texture of textures) {
      renderer.initTexture(texture);
      await nextFrame();
    }

    // Each mesh is drawn once on the real canvas with colour and
    // depth writes off: nothing shows, but its GPU set-up happens
    // in a frame of its own instead of all in the first one.
    const PARKED = 2;
    meshes.forEach((mesh) => mesh.layers.set(PARKED));
    for (const mesh of meshes) {
      const materials = [].concat(mesh.material);
      materials.forEach((material) => { material.colorWrite = false; material.depthWrite = false; });
      mesh.layers.set(0);
      renderer.render(scene, camera);
      await nextFrame();
    }
    meshes.forEach((mesh) => [].concat(mesh.material).forEach((material) => {
      material.colorWrite = true;
      material.depthWrite = true;
    }));
    if (ring) ring.material.depthWrite = false;   // the warm-up switched it back on
    model.traverse((object) => object.layers.set(0));
    ring?.layers.set(0);
  }

  function dispose() {
    if (ring) finishEntrance();
    model.removeFromParent();
  }

  return {
    model,
    animated,
    entrance,
    isMoving: () => moving,
    prepare,
    update,
    dispose,
    stats,
    // For the tests and the console: what the file gave us.
    info: {
      bones: bones.length,
      found: Object.fromEntries(Object.entries(bone).map(([k, b]) => [k, b?.name ?? null])),
      blinkShapes: blinks.length,
    },
  };
}
