// Checks a 3D avatar file before it is put on the hero stage.
//
//   node tools/check-avatar.mjs assets/avatar.glb
//
// It reads the .glb directly (no libraries) and reports whether it
// is a web-ready, rigged avatar: a skeleton with the main humanoid
// bones, the blink shapes the idle animation needs, a reasonable
// size, and textures a laptop can hold. It cannot judge likeness:
// whether the face looks like me is checked by eye (docs/AVATAR.md).
//
// Exit code 0 when every required check passes, 1 otherwise.

import { readFileSync, statSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node tools/check-avatar.mjs <file.glb>");
  process.exit(2);
}

/* ---------- Budgets ---------- */
const MAX_FILE_MB = 30;          // hard limit for the source file
const TARGET_FILE_MB = 8;        // what the page should download
const MAX_TRIANGLES = 100_000;   // whole avatar, all meshes
const MAX_TEXTURE_PX = 2048;     // longest side of any texture

// Main humanoid bones, by role. Names differ between tools
// (Mixamo, VRM, ARKit-style rigs), so each role accepts a few.
const BONES = {
  hips: ["hips", "pelvis"],
  spine: ["spine"],
  neck: ["neck"],
  head: ["head"],
  "left upper arm": ["leftarm", "leftupperarm", "upperarml", "upperarmleft", "larm"],
  "right upper arm": ["rightarm", "rightupperarm", "upperarmr", "upperarmright", "rarm"],
  "left hand": ["lefthand", "handl", "handleft"],
  "right hand": ["righthand", "handr", "handright"],
  "left upper leg": ["leftupleg", "leftupperleg", "thighl", "thighleft"],
  "right upper leg": ["rightupleg", "rightupperleg", "thighr", "thighright"],
  "left foot": ["leftfoot", "footl", "footleft"],
  "right foot": ["rightfoot", "footr", "footright"],
};
const BLINK = { left: ["eyeblinkleft", "eyeblink_l", "blink_l", "blinkleft"], right: ["eyeblinkright", "eyeblink_r", "blink_r", "blinkright"] };

/* ---------- Read the GLB container ---------- */
const bytes = readFileSync(file);
const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
const results = [];
const check = (required, ok, label, detail = "") => results.push({ required, ok, label, detail });

if (bytes.length < 20 || view.getUint32(0, true) !== 0x46546c67) {
  console.error("Not a binary glTF (.glb) file.");
  process.exit(1);
}
const version = view.getUint32(4, true);
let gltf = null;
let bin = null;
for (let offset = 12; offset + 8 <= bytes.length;) {
  const length = view.getUint32(offset, true);
  const type = view.getUint32(offset + 4, true);
  const chunk = bytes.subarray(offset + 8, offset + 8 + length);
  if (type === 0x4e4f534a) gltf = JSON.parse(new TextDecoder().decode(chunk));
  if (type === 0x004e4942) bin = chunk;
  offset += 8 + length;
}
check(true, version === 2 && gltf !== null, "glTF 2.0 binary", `version ${version}`);
if (!gltf) report();

/* ---------- Size ---------- */
const mb = statSync(file).size / 1024 / 1024;
check(true, mb <= MAX_FILE_MB, `file size at most ${MAX_FILE_MB} MB`, `${mb.toFixed(1)} MB`);
check(false, mb <= TARGET_FILE_MB, `file size at most ${TARGET_FILE_MB} MB for the web`, `${mb.toFixed(1)} MB`);

/* ---------- Geometry ---------- */
const accessors = gltf.accessors ?? [];
let triangles = 0;
for (const mesh of gltf.meshes ?? []) {
  for (const primitive of mesh.primitives ?? []) {
    if ((primitive.mode ?? 4) !== 4) continue;
    const count = primitive.indices !== undefined
      ? accessors[primitive.indices]?.count
      : accessors[primitive.attributes?.POSITION]?.count;
    triangles += Math.floor((count ?? 0) / 3);
  }
}
check(true, triangles > 0, "has triangle meshes", `${(gltf.meshes ?? []).length} meshes`);
check(false, triangles <= MAX_TRIANGLES, `at most ${MAX_TRIANGLES.toLocaleString("en-US")} triangles`, triangles.toLocaleString("en-US"));

/* ---------- Skeleton ---------- */
const skins = gltf.skins ?? [];
const nodes = gltf.nodes ?? [];
const jointNames = new Set(skins.flatMap((skin) => skin.joints.map((index) => nodes[index]?.name ?? "")));
const plain = (name) => name.toLowerCase().replace(/^.*[:|]/, "").replace(/^(mixamorig|bip0?1|def|j_bip_c|j_bip_l|j_bip_r)[_\s-]*/, "").replace(/[\s_.-]/g, "");
const plainJoints = new Set([...jointNames].map(plain));
check(true, skins.length > 0, "rigged (has a skin / skeleton)", `${skins.length} skin(s), ${jointNames.size} joints`);
const missing = Object.entries(BONES)
  .filter(([, names]) => !names.some((name) => plainJoints.has(name.replace(/[\s_.-]/g, ""))))
  .map(([role]) => role);
check(true, skins.length > 0 && missing.length === 0, "main humanoid bones present", missing.length ? `missing: ${missing.join(", ")}` : "hips, spine, neck, head, arms, hands, legs, feet");

/* ---------- Face shapes (blinking) ---------- */
const targetNames = new Set();
for (const mesh of gltf.meshes ?? []) {
  for (const name of mesh.extras?.targetNames ?? []) targetNames.add(name.toLowerCase());
  for (const primitive of mesh.primitives ?? []) {
    for (const name of primitive.extras?.targetNames ?? []) targetNames.add(name.toLowerCase());
  }
}
const hasBlink = (names) => names.some((name) => targetNames.has(name));
check(true, hasBlink(BLINK.left) && hasBlink(BLINK.right), "blink shapes (eyeBlinkLeft / eyeBlinkRight)", `${targetNames.size} morph targets`);
const arkit = ["jawopen", "mouthsmileleft", "mouthsmileright", "browinnerup"].filter((name) => targetNames.has(name));
check(false, arkit.length === 4, "ARKit face shapes for subtle expression", `${arkit.length} of 4 sampled`);

/* ---------- Textures ---------- */
function imageSize(data) {
  if (data[0] === 0x89 && data[1] === 0x50) return [data.readUInt32BE(16), data.readUInt32BE(20)];      // PNG
  if (data[0] === 0xff && data[1] === 0xd8) {                                                            // JPEG
    for (let i = 2; i < data.length - 9;) {
      if (data[i] !== 0xff) { i += 1; continue; }
      const marker = data[i + 1];
      if (marker >= 0xc0 && marker <= 0xc3) return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
      i += 2 + data.readUInt16BE(i + 2);
    }
  }
  if (data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP") {            // WebP
    const kind = data.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + data.readUIntLE(24, 3), 1 + data.readUIntLE(27, 3)];
    if (kind === "VP8 ") return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8L") { const b = data.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  }
  return null;
}
const sizes = [];
for (const image of gltf.images ?? []) {
  const bufferView = gltf.bufferViews?.[image.bufferView];
  if (!bufferView || !bin) continue;
  const data = Buffer.from(bin.subarray(bufferView.byteOffset ?? 0, (bufferView.byteOffset ?? 0) + bufferView.byteLength));
  const size = imageSize(data);
  if (size) sizes.push(size);
}
const largest = sizes.reduce((max, [w, h]) => Math.max(max, w, h), 0);
check(false, largest <= MAX_TEXTURE_PX, `textures at most ${MAX_TEXTURE_PX}px`, sizes.length ? `${sizes.length} textures, largest ${largest}px` : "no embedded textures measured");

/* ---------- Animations and extensions ---------- */
const animations = (gltf.animations ?? []).map((animation) => animation.name || "(unnamed)");
check(false, animations.length > 0, "includes animation clips (an idle is enough)", animations.length ? animations.join(", ") : "none: idle can be made in code from the bones");
const required = gltf.extensionsRequired ?? [];
const decoders = required.filter((name) => ["KHR_draco_mesh_compression", "EXT_meshopt_compression", "KHR_texture_basisu"].includes(name));
check(false, decoders.length === 0, "no compression that needs an extra decoder", decoders.length ? `needs: ${decoders.join(", ")}` : (required.join(", ") || "none required"));

report();

function report() {
  console.log(`\n${file}\n`);
  for (const { required: isRequired, ok, label, detail } of results) {
    const mark = ok ? "PASS" : isRequired ? "FAIL" : "WARN";
    console.log(`${mark}  ${label}${detail ? `  (${detail})` : ""}`);
  }
  const failed = results.filter((result) => result.required && !result.ok).length;
  console.log(failed ? `\n${failed} required check(s) failed: not ready for the hero stage.` : "\nReady for the likeness review (docs/AVATAR.md, step 4).");
  process.exit(failed ? 1 : 0);
}
