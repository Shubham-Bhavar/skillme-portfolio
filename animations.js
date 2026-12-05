/* =========================================================
   Shubham Bhavar — the desktop hero (GSAP)

   Who does what
   - GSAP (this file, desktop only): the hero entrance, the hero
     parallax and the pointer-driven tilt of the hero portrait,
     where a timeline and smooth retargeting (quickTo) matter.
   - reveal.js + CSS keyframes (style.css section 17): the scroll
     entrances, the count-ups and the current section in the
     navigation, on every screen size.
   - CSS: hover, focus, the phone menu and the project gallery
     panels. Nothing is animated twice.
   - Three.js (scene.js): the 3D stage behind the hero.

   The head script loads this file (and GSAP) only on desktop
   with motion allowed. Phones and tablets never download it.

   Reduced motion: everything here sits inside a
   gsap.matchMedia() condition, so if "reduce" is switched on
   later, GSAP reverts its tweens and the listeners are removed.

   Timing mirrors the CSS tokens: power3.out (--ease-reveal) and
   three speeds.
   ========================================================= */

"use strict";

function startHeroMotion() {
  const root = document.documentElement;
  const { gsap } = window;

  // GSAP did not load: show everything as it is.
  if (!gsap) {
    root.classList.remove("anim");
    return;
  }

  window.__motionReady = true;

  const EASE = "power3.out";
  const SPEED = { fast: 0.32, normal: 0.64, slow: 1.1 };

  const media = gsap.matchMedia();

  media.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 64rem)",
      finePointer: "(hover: hover) and (pointer: fine)",
    },
    (context) => {
      const { motion, desktop, finePointer } = context.conditions;

      if (!motion || !desktop) {
        root.classList.remove("anim");
        return undefined;
      }

      const cleanups = [];
      if (root.classList.contains("anim")) heroEntrance();
      cleanups.push(heroParallax());
      if (finePointer) cleanups.push(heroPointer());

      // Runs when a condition changes (e.g. reduced motion is
      // switched on): GSAP reverts its own tweens; listeners are
      // removed here.
      return () => cleanups.forEach((cleanup) => cleanup && cleanup());
    }
  );


  /* ---------- 1. Hero entrance ----------
     The text lines rise in one after another while the portrait
     turns in from a steeper angle; the floating facts appear
     last. CSS hid the text with .anim until now. The portrait is
     never faded: it is painted at once (it is the largest thing
     on the first screen) and only turns and settles. */
  function heroEntrance() {
    const lines = gsap.utils.toArray(".hero__content > *");
    const scene = document.querySelector(".hero__scene");

    const timeline = gsap.timeline({
      defaults: { ease: EASE, duration: SPEED.slow },
      onStart: () => root.classList.remove("anim"),
    });

    timeline
      .fromTo(lines, { opacity: 0, y: 28 }, { opacity: 1, y: 0, stagger: 0.07, clearProps: "transform" })
      .fromTo(".hero__stage", { y: 40 }, { y: 0, duration: 1.4, clearProps: "transform" }, 0.12);

    if (scene) {
      timeline.fromTo(scene, { "--tilt-y": -42, "--tilt-x": 14 }, { "--tilt-y": -16, "--tilt-x": 6, duration: 1.6 }, 0.12);
    }

    // Opacity only: the chips keep their CSS depth (translateZ).
    timeline.fromTo(".hero__chip", { opacity: 0 }, { opacity: 1, stagger: 0.14, duration: SPEED.normal }, 0.8);
  }


  /* ---------- 2. Hero parallax ----------
     As the hero scrolls away, the text drifts up faster than the
     portrait, so the two separate in depth: from the moment the
     hero's top reaches the top of the screen until its bottom
     does. quickTo follows the scroll smoothly. The hero is
     measured by a ResizeObserver (when its size changes, after
     layout), never while scrolling. */
  function heroParallax() {
    const hero = document.querySelector(".hero");
    const content = document.querySelector(".hero__content");
    if (!hero || !content) return undefined;

    const toY = gsap.quickTo(content, "y", { duration: 0.6, ease: "power2.out" });
    let top = 0;
    let height = 0;
    const onScroll = () => {
      if (!height) return;
      const progress = Math.min(Math.max((window.scrollY - top) / height, 0), 1);
      toY(-64 * progress);
    };
    const sizes = new ResizeObserver(() => {
      top = hero.offsetTop;
      height = hero.offsetHeight;
      onScroll();
    });

    sizes.observe(hero);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", onScroll);
      gsap.set(content, { clearProps: "transform" });
    };
  }


  /* ---------- 3. Pointer tilt (mouse or trackpad) ----------
     The portrait turns towards the pointer while it is over the
     hero, and settles back when it leaves. quickTo keeps one
     tween per axis and retargets it, so fast movement stays
     smooth. scene.js follows the same pointer for its camera. */
  function heroPointer() {
    const hero = document.querySelector(".hero");
    const scene = document.querySelector(".hero__scene");
    if (!hero || !scene) return undefined;

    const REST = { x: 6, y: -16 };
    const toX = gsap.quickTo(scene, "--tilt-x", { duration: 0.9, ease: EASE });
    const toY = gsap.quickTo(scene, "--tilt-y", { duration: 0.9, ease: EASE });

    const onMove = (event) => {
      const box = hero.getBoundingClientRect();
      const nx = ((event.clientX - box.left) / box.width) * 2 - 1;   // -1 … 1
      const ny = ((event.clientY - box.top) / box.height) * 2 - 1;
      toY(REST.y + nx * 14);
      toX(REST.x - ny * 9);
    };
    const onLeave = () => {
      toX(REST.x);
      toY(REST.y);
    };

    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }
}

// Loaded by the head script, possibly before the page is parsed.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startHeroMotion, { once: true });
} else {
  startHeroMotion();
}
