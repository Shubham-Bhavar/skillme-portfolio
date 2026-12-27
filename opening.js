/* =========================================================
   Shubham Bhavar — the opening

   Once per visit. My SB logo writes itself stroke by stroke, gains
   depth and turns in 3D, then flies down and lands on the SB of the
   laptop in the desk picture. As it touches the lid the lamp comes on.

   No library and no canvas: the logo is drawn once as SVG, stacked a
   few pixels apart for its depth, and only transforms move it.
   index.html loads this file only when the opening will play. It says
   "opening-plays" when it starts; without that the lamp simply comes
   on. "lamp-on" ends it at any time: index.html sends it on a key, a
   tap or a scroll.
   ========================================================= */

(async () => {
  "use strict";

  const root = document.documentElement;
  const TURN = 1000; // written: it gains depth and turns
  const FLY = 1650; // it leaves for the laptop, my name starts to rise
  const LAND = 2300; // it touches the lid
  // Half the layers on a phone: the logo is small there, and each
  // layer is work for its processor.
  const LAYERS = root.clientWidth < 544 ? 10 : 20;
  const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

  // The SB on the lid, in pixels of the 1888px wide desk picture.
  const LID = { x: 714, y: 703, width: 98, height: 68, scene: 1888 };
  // The logo in its own 210 x 154 box: where its ink begins and ends.
  const INK = { x: 103.5, y: 77, width: 197, height: 146 };

  // Traced from my logo. `pen` is the way the stroke is written.
  const STROKES = [
    {
      shape: "M116.8 4.5C119.4 4.6 122.1 5.1 124.6 5.8C126.2 6.3 127.7 7.1 129.0 8.0C129.9 8.5 130.5 9.2 131.1 10.0C131.6 10.8 132.0 11.8 132.1 12.7C132.3 13.9 132.3 15.0 132.1 16.1C131.7 17.7 131.1 19.3 130.2 20.7C128.9 22.8 127.4 24.8 125.7 26.6C123.0 29.2 119.8 31.3 116.8 33.7C116.0 34.3 115.3 35.0 114.4 35.5C114.0 35.7 113.6 35.8 113.1 35.8C114.3 34.6 115.5 33.2 116.5 31.8C117.8 29.9 119.2 28.0 120.2 26.0C120.9 24.3 121.5 22.6 121.7 20.8C122.0 19.3 121.8 17.8 121.5 16.3C121.3 15.2 120.8 14.2 120.1 13.2C119.3 12.2 118.4 11.2 117.3 10.5C115.9 9.6 114.4 8.9 112.8 8.4C110.8 7.9 108.6 7.5 106.4 7.6C104.0 7.6 101.4 7.8 99.0 8.5C96.0 9.3 93.0 10.4 90.2 11.8C87.5 13.1 85.0 14.7 82.6 16.5C80.7 18.0 78.9 19.7 77.3 21.7C76.2 23.1 75.4 24.7 74.8 26.4C74.3 27.7 74.1 29.0 74.1 30.3C74.2 31.8 74.5 33.3 75.1 34.6C75.7 36.1 76.5 37.6 77.6 38.8C79.9 41.3 82.4 43.4 85.0 45.4C88.2 47.9 91.6 49.9 94.8 52.2C98.4 54.6 102.1 56.8 105.4 59.5C108.3 61.7 111.0 64.2 113.5 66.8C115.2 68.6 116.9 70.5 118.2 72.6C119.1 74.2 119.7 75.9 120.1 77.7C120.5 79.3 120.7 81.0 120.5 82.6C120.3 84.8 119.6 86.9 118.8 88.8C118.0 90.8 116.9 92.7 115.5 94.3C113.5 96.8 111.3 99.0 108.9 101.0C105.9 103.4 102.8 105.5 99.5 107.5C96.4 109.4 93.1 111.0 89.8 112.5C85.8 114.2 81.8 115.9 77.7 117.2C73.8 118.5 69.7 119.5 65.7 120.3C62.1 121.1 58.5 121.7 54.8 122.1C51.0 122.5 47.2 122.8 43.4 122.8C39.5 122.8 35.7 122.5 31.9 122.0C29.0 121.6 26.0 121.0 23.2 120.1C20.3 119.2 17.6 118.1 15.0 116.6C13.1 115.6 11.4 114.2 9.9 112.7C8.5 111.3 7.4 109.6 6.4 107.9C5.7 106.4 5.1 104.8 4.9 103.2C4.6 101.1 4.6 98.9 4.8 96.8C5.1 94.8 5.7 92.9 6.5 91.1C7.5 89.0 8.7 87.0 10.2 85.2C12.2 82.8 14.4 80.6 16.9 78.6C19.5 76.6 22.3 74.9 25.3 73.4C28.7 71.7 32.2 70.3 35.8 69.0C38.5 68.0 41.4 67.2 44.2 66.4C44.8 66.3 45.5 66.3 46.1 66.4C42.5 67.8 38.9 69.6 35.5 71.6C32.8 73.2 30.3 75.0 28.0 77.1C25.9 79.0 24.0 81.1 22.4 83.4C21.1 85.3 20.1 87.4 19.3 89.6C18.7 91.3 18.5 93.2 18.4 95.0C18.4 96.8 18.7 98.7 19.3 100.4C19.7 102.0 20.4 103.5 21.3 104.9C22.6 106.6 24.1 108.2 25.8 109.5C27.6 110.9 29.6 112.2 31.7 113.1C34.3 114.2 37.0 115.1 39.7 115.6C42.8 116.3 46.0 116.7 49.1 116.7C52.3 116.7 55.5 116.3 58.6 115.8C61.8 115.2 65.1 114.3 68.2 113.2C71.8 112.0 75.3 110.5 78.8 108.8C82.3 107.1 85.8 105.1 89.1 102.8C91.8 101.0 94.4 98.9 96.8 96.7C98.6 95.0 100.2 93.0 101.5 90.9C102.4 89.6 103.0 88.0 103.4 86.4C103.7 85.1 103.8 83.8 103.6 82.5C103.3 81.0 102.8 79.6 102.1 78.3C101.2 76.7 100.0 75.3 98.7 74.0C96.3 71.8 93.7 69.8 90.9 67.9C87.0 65.2 82.7 62.9 78.7 60.3C75.4 58.1 72.0 56.1 68.9 53.6C66.7 51.8 64.7 49.8 63.0 47.6C61.7 46.1 60.8 44.3 60.0 42.5C59.4 40.9 59.1 39.3 59.0 37.6C58.9 35.8 59.1 34.0 59.6 32.2C60.2 30.2 61.0 28.1 62.2 26.3C63.6 24.1 65.3 22.0 67.2 20.2C69.5 18.1 72.0 16.2 74.7 14.6C77.8 12.7 81.1 11.1 84.5 9.8C88.1 8.4 91.7 7.3 95.4 6.4C98.8 5.6 102.3 5.1 105.8 4.8C109.4 4.5 113.1 4.3 116.8 4.5Z",
      pen: "M114 40C124 34 134 24 130 13C124 3 100 5 84 14C64 25 60 44 80 56C98 67 114 74 115 90C116 108 88 121 58 122C28 123 8 112 12 92C16 78 32 70 54 66",
      width: 36, from: 0, to: 420, fill: "url(#sb-body)",
    },
    {
      shape: "M166.7 57.9C167.2 57.9 167.7 58.0 168.1 58.1C166.7 59.0 165.3 60.1 164.0 61.3C162.4 62.8 160.7 64.5 159.3 66.3C156.8 69.8 154.7 73.6 152.5 77.2C150.1 81.2 147.8 85.2 145.5 89.2C143.0 93.4 140.6 97.6 138.1 101.6C135.4 105.8 132.7 110.0 129.8 114.0C127.2 117.6 124.4 121.1 121.4 124.5C119.0 127.2 116.5 129.8 113.7 132.1C110.8 134.6 107.7 136.8 104.4 138.8C101.3 140.7 98.1 142.3 94.7 143.7C91.0 145.2 87.2 146.5 83.3 147.5C80.0 148.3 76.5 148.8 73.0 149.3C69.7 149.7 66.4 149.7 63.0 149.9C62.4 149.9 61.7 149.9 61.0 149.8C60.5 149.8 60.0 149.7 59.6 149.5C61.4 149.2 63.3 148.8 65.2 148.4C68.4 147.7 71.7 147.3 74.9 146.3C78.5 145.1 82.1 143.7 85.5 142.0C88.8 140.4 91.9 138.6 94.9 136.5C98.3 134.1 101.5 131.4 104.5 128.6C107.4 125.8 109.9 122.8 112.4 119.7C115.3 116.1 118.0 112.3 120.6 108.5C123.2 104.7 125.6 100.7 128.0 96.7C130.5 92.8 132.8 88.8 135.2 84.8C137.5 80.8 139.7 76.7 142.0 72.7C143.8 69.7 145.4 66.6 147.4 63.7C148.0 62.8 148.9 62.0 149.8 61.4C151.4 60.5 153.1 59.7 154.8 59.3C157.9 58.5 161.1 58.3 164.2 58.0C165.0 57.9 165.8 57.8 166.7 57.9Z",
      pen: "M172 57C156 62 152 76 144 90C134 108 122 124 106 136C92 146 74 151 56 153",
      width: 32, from: 330, to: 590, fill: "#F4F6F7",
    },
    {
      shape: "M172.9 45.0C176.2 45.0 179.6 45.2 182.8 45.8C185.6 46.3 188.3 47.2 190.9 48.4C192.7 49.2 194.4 50.3 195.9 51.6C197.0 52.6 197.9 53.8 198.6 55.1C199.2 56.2 199.6 57.5 199.7 58.8C199.8 60.1 199.7 61.5 199.4 62.8C199.0 64.4 198.4 65.9 197.5 67.3C196.2 69.2 194.7 71.0 193.0 72.5C190.8 74.5 188.3 76.3 185.8 77.8C182.8 79.5 179.5 80.8 176.3 82.2C175.6 82.5 174.8 82.7 174.1 83.1C173.6 83.4 173.2 83.9 172.9 84.4C175.6 85.1 178.3 85.9 180.9 87.1C183.6 88.2 186.3 89.6 188.7 91.3C190.7 92.7 192.6 94.4 194.2 96.3C195.4 97.7 196.3 99.3 196.9 101.0C197.6 102.5 198.0 104.2 198.1 105.8C198.2 107.6 198.1 109.5 197.6 111.2C197.1 113.2 196.3 115.0 195.3 116.7C193.9 118.9 192.3 121.1 190.4 122.9C188.2 125.1 185.7 127.1 183.1 128.8C180.2 130.7 177.1 132.4 174.0 133.7C170.5 135.2 166.8 136.4 163.1 137.4C159.3 138.4 155.3 139.1 151.4 139.7C147.2 140.2 143.1 140.5 138.9 140.5C134.7 140.6 130.6 140.1 126.4 139.9C125.7 139.9 125.1 139.9 124.4 139.8C123.9 139.7 123.5 139.5 123.0 139.3C125.7 139.2 128.3 139.0 130.9 138.8C134.9 138.5 138.9 138.4 142.9 137.8C146.2 137.4 149.4 136.6 152.6 135.6C156.1 134.5 159.5 133.3 162.8 131.7C165.9 130.1 168.9 128.3 171.6 126.1C173.8 124.4 175.9 122.5 177.6 120.3C179.2 118.4 180.5 116.3 181.6 114.0C182.3 112.4 182.8 110.6 183.0 108.8C183.3 107.0 183.2 105.1 182.8 103.3C182.5 101.7 181.9 100.2 181.1 98.7C180.2 97.2 179.1 95.7 177.8 94.4C176.0 92.8 174.0 91.2 171.8 90.0C169.5 88.7 167.0 87.8 164.5 87.0C162.6 86.4 160.6 86.2 158.7 85.8C158.2 85.7 157.7 85.6 157.2 85.4C159.3 84.8 161.3 84.1 163.2 83.3C166.1 82.2 169.1 81.1 171.9 79.6C174.5 78.1 176.9 76.4 179.1 74.4C181.1 72.6 182.8 70.6 184.3 68.5C185.3 67.1 186.0 65.6 186.5 64.0C186.9 62.8 187.0 61.4 186.9 60.1C186.9 59.0 186.6 57.8 186.2 56.8C185.7 55.6 185.0 54.4 184.0 53.5C182.9 52.4 181.5 51.4 180.1 50.7C177.8 49.6 175.4 48.8 173.0 48.3C169.9 47.8 166.7 47.6 163.5 47.7C160.0 47.8 156.6 48.3 153.1 48.7C151.6 48.8 150.2 49.3 148.7 49.5C148.2 49.5 147.7 49.5 147.2 49.5C148.3 48.8 149.5 48.3 150.7 47.9C154.3 47.0 157.8 46.2 161.5 45.8C165.3 45.3 169.1 45.0 172.9 45.0Z",
      pen: "M142 52C156 46 178 44 192 52C204 62 192 78 172 85C166 87 160 87 156 87C176 86 196 98 196 114C194 134 158 143 120 142",
      width: 34, from: 500, to: 860, fill: "#F4F6F7",
    },
    {
      shape: "M174.6 33.2C178.3 33.3 181.9 33.6 185.5 34.2C188.6 34.8 191.7 35.8 194.6 36.9C196.6 37.6 198.4 38.8 200.2 39.8C201.0 40.2 201.6 40.8 202.2 41.3C199.8 40.4 197.4 39.6 194.8 39.0C191.8 38.3 188.7 37.6 185.5 37.4C182.0 37.1 178.5 37.1 175.0 37.4C171.0 37.7 167.1 38.4 163.2 39.2C159.1 40.1 155.1 41.2 151.1 42.5C147.2 43.9 143.4 45.6 139.7 47.4C136.1 49.1 132.6 51.0 129.2 53.1C125.4 55.5 121.8 58.2 118.1 60.7C117.6 61.0 117.0 61.3 116.5 61.6C116.2 61.7 115.9 61.8 115.7 62.0C115.0 61.6 114.3 61.2 113.7 60.7C111.2 58.7 108.6 56.6 106.1 54.4C105.4 53.8 104.8 53.1 104.1 52.4C107.6 50.4 111.1 48.6 114.7 47.0C118.7 45.2 122.7 43.5 126.7 42.1C130.8 40.6 134.9 39.2 139.1 38.1C143.2 36.9 147.5 36.0 151.7 35.2C155.3 34.5 159.0 34.0 162.6 33.7C166.6 33.3 170.6 33.1 174.6 33.2Z",
      pen: "M104 60C130 44 166 32 206 46",
      width: 30, from: 780, to: 980, fill: "url(#sb-arc)",
    },
  ];

  // The first screen is enough; the rest of the page may still load.
  while (!document.querySelector(".hero__band")) await new Promise(requestAnimationFrame);
  const scene = document.querySelector(".studio__scene");
  if (!scene || !root.classList.contains("lights-off") || !scene.animate) return;

  /* ---------- Draw it ---------- */
  const outline = STROKES.map((stroke) => stroke.shape).join("");
  const side = (layer) => `<svg class="opening__side" viewBox="0 0 210 154" style="--shade: ${Math.round((layer / LAYERS) * 100)}%"><path d="${outline}"/></svg>`;
  const logo = document.createElement("div");
  logo.className = "opening__logo";
  logo.innerHTML = `
    ${Array.from({ length: LAYERS }, (_, index) => side(LAYERS - index)).join("")}
    <svg class="opening__face" viewBox="0 0 210 154">
      <defs>
        <radialGradient id="sb-body" gradientUnits="userSpaceOnUse" cx="114" cy="90" r="62"><stop offset="0.4" stop-color="#00DEDE"/><stop offset="0.95" stop-color="#F4F6F7"/></radialGradient>
        <linearGradient id="sb-arc" gradientUnits="userSpaceOnUse" x1="104" y1="60" x2="142" y2="44"><stop stop-color="#C4F3F3"/><stop offset="1" stop-color="#00DEDE"/></linearGradient>
        ${STROKES.map((stroke, index) => `<mask id="sb-pen-${index}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="250" height="200"><path d="${stroke.pen}" pathLength="1" stroke="#fff" stroke-width="${stroke.width}" fill="none"/></mask>`).join("")}
      </defs>
      ${STROKES.map((stroke, index) => `<g mask="url(#sb-pen-${index})"><path d="${stroke.shape}" fill="${stroke.fill}"/></g>`).join("")}
    </svg>`;
  const stage = document.createElement("div");
  stage.className = "opening";
  stage.setAttribute("aria-hidden", "true");
  stage.append(logo);

  const width = Math.min(root.clientWidth * 0.8, window.innerHeight * 0.7, 620);
  const unit = width / 210;
  logo.style.width = `${width}px`;
  logo.style.transformOrigin = `${INK.x * unit}px ${INK.y * unit}px`;
  const place = (x, y) => `${x - INK.x * unit}px ${y - INK.y * unit}px`;
  logo.style.translate = place(root.clientWidth / 2, window.innerHeight * 0.47);

  /* ---------- Play ---------- */
  document.body.append(stage);
  window.dispatchEvent(new Event("opening-plays"));

  const all = { duration: LAND, fill: "both" };
  const at = (time) => time / LAND;
  logo.querySelectorAll("mask path").forEach((pen, index) => {
    const { from, to } = STROKES[index];
    pen.animate({ strokeDashoffset: [1.03, 0] }, { duration: to - from, delay: from, easing: "cubic-bezier(0.45, 0, 0.4, 1)", fill: "both" });
  });
  logo.animate([
    { transform: "rotateX(12deg) rotateY(-24deg)", easing: "ease-out" },
    { transform: "rotateX(12deg) rotateY(-30deg)", offset: at(TURN), easing: EASE },
    { transform: "rotateX(6deg) rotateY(30deg)", offset: at(FLY), easing: EASE },
    { transform: "rotateX(0deg) rotateY(0deg)" },
  ], all);
  const gap = (20 / LAYERS) * Math.max(1, width / 220);
  logo.querySelectorAll(".opening__side").forEach((layer, index) => {
    const back = `translateZ(${-(LAYERS - index) * gap}px)`;
    layer.animate([
      { transform: "none", opacity: 0 },
      { transform: "none", opacity: 0, offset: at(TURN - 1) },
      { transform: "none", opacity: 1, offset: at(TURN), easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      { transform: back, opacity: 1, offset: at(TURN + 420) },
      { transform: back, opacity: 1, offset: at(FLY), easing: EASE },
      { transform: "none", opacity: 1 },
    ], all);
  });

  // Off to the lid: measured now, when the page has its final layout.
  // Where the laptop is outside the screen the logo stays and fades.
  const leave = setTimeout(() => {
    const box = scene.getBoundingClientRect();
    const zoom = box.width / LID.scene;
    const x = box.left + LID.x * zoom;
    const y = box.top + LID.y * zoom;
    if (x > 0 && x < root.clientWidth && y > 0 && y < window.innerHeight) {
      logo.animate({
        translate: place(x, y),
        scale: `${(LID.width * zoom) / (INK.width * unit)} ${(LID.height * zoom) / (INK.height * unit)}`,
      }, { duration: LAND - FLY, easing: EASE, fill: "forwards" });
    }
  }, FLY);
  // The text starts to rise and the dark desk appears under the logo.
  const text = setTimeout(() => root.classList.remove("booting"), FLY + 60);
  const land = setTimeout(() => window.dispatchEvent(new Event("opening-ends")), LAND); // index.html: lamp on
  window.addEventListener("lamp-on", () => {
    clearTimeout(leave);
    clearTimeout(text);
    clearTimeout(land);
    stage.animate({ opacity: [1, 0] }, { duration: 220, easing: "ease-out", fill: "both" }).finished.then(() => stage.remove());
  }, { once: true });
})();
