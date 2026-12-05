# The 3D avatar: status and what it needs

**Status (5 December 2026): integrated on desktop, waiting for my likeness review.** My own avatar now stands on the hero stage on desktops with a mouse and a working GPU. Everywhere else the real photo stays.

## The model on the site

| | |
| --- | --- |
| **Source** | My avatar, supplied as an FBX file (`avatar.zip`). Its mesh and texture names match Avatar SDK's MetaPerson format. |
| **`assets/avatar-source.glb`** | The faithful conversion: every mesh, all 51 ARKit face shapes, 91-bone humanoid rig, 1K textures. 14.9 MB, 117,466 triangles. Not loaded by the page, and kept locally only (git-ignored) to keep the repository small. |
| **`assets/avatar.glb`** (what the page loads) | Same model without the teeth (the mouth never opens), with only the `eyeBlinkLeft` / `eyeBlinkRight` shapes, stored compactly. 4.7 MB, 110,348 triangles, 10 textures at most 1024 px, no extra decoder needed. |
| **Rig** | Hips, spine (3), neck (3), head, eyes, shoulders, arms with twist bones, hands with all fingers, legs, feet and toes. T-pose in the file; `avatar.js` lowers the arms. |
| **Outfit** | Black suit, white shirt, dark tie, black shoes. |

**How it was converted:**

1. The FBX was loaded with Three.js r187's FBXLoader in a local page, with nothing uploaded.
2. Duplicate vertices were merged. The FBX stores 352,000 vertices; this reduced them to 94,000.
3. The materials were changed to standard PBR materials. The hair uses an alpha cut-out.
4. The result was exported with GLTFExporter, with textures kept as JPEG, except the hair, which stays PNG for its alpha.
5. The web copy was then stored compactly, from 7.9 MB to 4.7 MB, using only features Three.js's GLTFLoader reads without a decoder:
   - skin weights and bone indices as bytes
   - normals and texture coordinates quantized (`KHR_mesh_quantization`)
   - the hair texture as WebP with its transparency (`EXT_texture_webp`)

   A still render before and after differs by 0.03/255 on average, with 3 pixels of 520,000 differing by more than 16.
6. Both files pass `node tools/check-avatar.mjs`. The warnings are about the triangle count, which is about 10% over the 100,000 budget, mostly from the hair (46k) and the outfit (40k), and about the lack of an animation clip, since the entrance and head turns are made in code.

**Measured:**

- On this laptop's Intel UHD 620, a low-end integrated GPU, the avatar draws at 60 fps at 1440×900.
- Nothing loops. After its entrance (about 3 seconds, once per visit) the avatar stands still, and the stage draws again only while the camera or the head is still easing after a mouse move.
- **No freeze when it appears.** Drawn straight away, its first frame was a single 1.27-second task: shader compiles, texture uploads, and set-up for each mesh. `avatar.js` now:
  1. compiles the shaders in the background
  2. uploads one texture per frame
  3. draws each mesh once on the canvas with writes switched off, one per frame

  Visitors meanwhile still see the photo. The first visible frame then takes about 2.5 ms, and the longest set-up task is about 180 ms.
- **What it costs in Lighthouse (desktop).** These were paired runs on the real GPU, with motion on and 3 runs each, against an identical copy without the avatar (2026-12-05, on mains power, benchmark index about 1,700):

  | | Without the avatar | With the avatar |
  | --- | --- | --- |
  | Performance (median) | 100 | 91 |
  | TBT | 27 ms | 245 ms |
  | Longest task | 113 ms | 120 ms |
  | First paint, LCP, CLS | 0.34 s / 0.44 s / 0 | 0.32 s / 0.39 s / 0 |
  | Extra download | — | 4.6 MB, fetched after the page has loaded |

  The extra TBT comes from the one-time set-up tasks and the 3-second entrance. Once it has played, nothing is drawn. Before the entrance replaced the looping idle, the same pairing gave 72 against 86, with TBT of 808 against 312 ms, on battery, so the two pairs are not directly comparable. Phones and tablets are unaffected: they download none of it.

**Where the avatar shows, and where the photo stays:**

| Situation | What visitors see |
| --- | --- |
| Desktop with a mouse and a GPU | The avatar. On the first page of a visit it makes its entrance; then it stands still and turns its head towards the mouse. |
| Reduced motion | The avatar, as one still frame. |
| Phones and tablets | The photo. No Three.js and no model are downloaded. |
| No usable GPU (software WebGL) | The photo. The model is not downloaded. |
| The model is missing, corrupt or still downloading | The photo. |

Nothing generic stands in for me, and the photo is never presented as the 3D model.

## Why it cannot be made inside this project

A web avatar that looks like a specific person needs three things that come from a 3D tool, not from a web page or a code editor:

1. **A head reconstructed from photos of the face,** so the likeness is real.
2. **A body mesh with a skeleton (a rig),** so it can breathe, turn its head and stand naturally.
3. **Face shapes (blend shapes),** at least for blinking.

None of these can be honestly produced by hand-writing code or by converting one ordinary photo into a `.glb`. That step has to happen in a photo-to-avatar tool, run by me with my own photos.

## Are the current photos enough?

- **The seafront photo** is good for overall build and clothing style. It is not enough for the face: the face is only about 120 pixels across, it is lit by an overcast sky, and the arms are crossed, which hides the body's proportions.
- **The portrait on the site** (`images/profile.jpg`) is frontal and well lit, but small (616 × 823) and only one angle.

**New photos to take** (phone main camera, not the front camera if possible):

- three face photos: straight on, turned about 45° left, and 45° right
- even daylight or soft indoor light, no strong shadows, no backlight
- a neutral expression with the mouth closed, hair as I usually wear it, no glasses, cap or earphones
- the face filling most of the frame, in focus
- optionally, one full-body photo standing straight with arms slightly away from the body, for proportions
- my height in centimetres

## Ways to make the model

These tools existed when this was written (December 2026). Check each one's current terms before uploading photos, because they process your face on their servers.

| Option | Cost | What you get | Notes |
| --- | --- | --- | --- |
| **MetaPerson Creator** (avatarsdk.com) | first avatar free, by the vendor's own pages; later ones cost credits | A full-body avatar from one front-facing selfie, with a humanoid rig, exported as GLB | Suggested first: needs only one photo. The free export is at default settings (lower detail, 1K JPG textures), which suits the web. Whether the free export has blink shapes is not confirmed; `check-avatar.mjs` will tell. |
| **Avaturn** (avaturn.me) | free tier reported by third-party listings | A full-body avatar from face photos, exported as GLB, with a humanoid rig; ARKit face shapes are reported, but one listing puts them in the paid plan | Second choice. Choose a black shirt and trousers if offered, then export as GLB. |
| **Character Creator 5 + Headshot 3** (Reallusion) | paid (from about US$199) | The most realistic head from a photo, a full rig and face shapes | Desktop software. The export path to GLB is through FBX and Blender; check the export menu. |

**Ready Player Me is not an option:** its public service shut down on 31 January 2026.

**Outfit:** a black formal shirt or a dark blazer, as in the brief. If the tool's outfits don't fit, choose the plainest dark top. Clothing can be changed later in Blender.

## The file to deliver

Save it as `assets/avatar-source.glb` (keep the original export untouched). It must have:

- **Format:** glTF 2.0 binary (`.glb`)
- **Rig:** a humanoid skeleton: hips, spine, neck, head, arms, hands, legs, feet. Mixamo, VRM or ARKit-style bone names all work.
- **Face shapes:** `eyeBlinkLeft` and `eyeBlinkRight` at minimum. The full ARKit set is better.
- **Pose:** A-pose or T-pose with arms down slightly. The standing idle is added in code.
- **Size:** at most 30 MB for the source file. The web copy is reduced to about 8 MB.
- **Textures:** at most 2048 px each. A 1024 px texture is enough for the face at hero size.
- **Polygons:** at most about 100,000 triangles for the whole avatar.

## Checking it before it goes on the page

1. **Structure:**
   ```
   node tools/check-avatar.mjs assets/avatar-source.glb
   ```
   This checks the rig, the main bones, the blink shapes, the file size, the triangles and the textures. It must print no FAIL lines.
2. **Web copy:** textures are resized and the file is compressed into `assets/avatar.glb`, then checked again with the same command.
3. **Rendering:** the model is rendered on the stage with the real lights, from the front and three-quarters, at desktop size.
4. **Likeness review, by me:** the front render is compared side by side with my photos. If it does not look like me, it does not go on the site. The likeness is a judgement no script can make.

## How it is wired

- **Turning it on:** add `data-avatar="assets/avatar.glb"` to the `.hero__canvas` element in `index.html`. Without that attribute nothing below loads.
- **Loading:** `scene.js` builds the stage first, then imports `avatar.js`, which loads the model with Three.js's GLTFLoader. The loader is copied into `vendor/three/addons/` at the same version, r187, about 38 KB gzipped. All of this happens only on desktop with a mouse or trackpad, after the page has loaded. Phones and tablets download none of it and keep the photo.
- **Placing:** the model is scaled to a fixed height and stands on the plinth. It is lit by the front key light and rimmed by the teal back light. A T-pose is lowered to relaxed arms, whatever the rig's bone axes. Mixamo, Avaturn, VRM and ARKit-style bone names are recognised.
- **Entrance, once per visit (about 3 s):** a thin teal ring closes in from the plinth's edge and rises up the body. The model appears below it, from the feet up, while it turns from the side towards the hero text. Then the ring fades, the avatar blinks once with its `eyeBlinkLeft` / `eyeBlinkRight` face shapes, and it stands still. The cut is a clipping plane set before the shaders are compiled, so the entrance costs no extra compile. Once it has played, the browser session remembers it (`sessionStorage`), so going back to the home page or reloading shows the avatar straight away. A new visit plays it again.
- **After the entrance:** nothing loops. No breathing or blinking runs in the background.
- **Head:** turns up to about 18° towards the pointer, then eases back when the pointer leaves the hero. The stage draws only while the head is still moving.
- **The photo:** when the model is ready, the photo frame and its back plate fade out on desktop. The floating facts stay, and the stage gets a screen-reader label.
- **Reduced motion:** one still frame. No entrance and no head movement.
- **Cost:** the stage renders every frame only during the entrance and while the head or camera is easing. Off screen it stops. When the page is closed, the model's geometry, textures and skeleton are released with the rest of the stage.
- **If loading fails:** the photo stays and the stage works as before.
- **Tested with the real model on the real GPU:** at 1440 with motion on and with reduced motion, and at 768 and 375 with both settings. The model loads, the entrance finishes with one blink, then drawing stops. A reload in the same visit shows the avatar at once with no entrance. The head follows the pointer within its limit and eases back, then drawing stops again. Rendering stops off screen and resumes, and cleanup works. The console shows no errors and no request fails. Phones and tablets download no avatar files.

## Still open

1. **Likeness review, by me:** the front render is compared side by side with my photos. If it does not look like me, it comes off: remove `data-avatar` from `index.html`.
2. **Optional:** a still WebP rendered from the model for phones and tablets, if I want the avatar there too.
3. **Optional:** trim the hair and outfit meshes in a 3D tool to bring the web copy under 100,000 triangles.
