/* =========================================================
   Shubham Bhavar — the project portal

   A project card opens into a full-screen case study: its picture
   grows into the large one, the page falls back, and the text
   arrives. Closing plays it the other way and puts the visitor back
   exactly where they were.

   - One native <dialog>, reused by every project (focus stays inside,
     the page behind is inert).
   - The address becomes #case-<project>, so a case study can be
     linked, reloaded and closed with the browser's Back button.
   - The movement is a View Transition (see morph() in cinema.js).
     Without that feature, or with reduced motion, it simply opens.

   Loaded by cinema.js when the projects are near or a case is opened.
   Uses the project data and the safe HTML helpers of script.js.
   ========================================================= */

const PREFIX = "#case-";
const idFromHash = () => (location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : "");
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const enter = (step) => `data-enter style="--e: ${step}"`;

export function createPortal({ morph, STUDIES }) {
  const siteTitle = document.title;
  let dialog = null;
  let current = "";      // the project on screen
  let openedFrom = null; // { id, y, place, opener }: where to go back to
  let pushed = false;    // this page added the history entry

  /* ---------- What is on the page ---------- */
  const card = (id) => document.getElementById(`project-${id}`);
  const frameOf = (id) => card(id)?.querySelector(".viewer__screen, .sheet__frame");
  const cardPicture = (id) => card(id)?.querySelector(".viewer__image, .sheet__body");
  const cardTitle = (id) => card(id)?.querySelector(".case__title");
  // The projects in the list right now (a filter may be on).
  const listed = () => listedIds();
  const onScreen = (element) => {
    if (!element) return false;
    const box = element.getBoundingClientRect();
    return box.bottom > 0 && box.top < window.innerHeight && box.width > 0;
  };

  // Where an element stands in the page, without the movements (reveal,
  // tilt) that may be running on it.
  const placeOf = (element) => {
    let top = 0;
    for (let at = element; at; at = at.offsetParent) top += at.offsetTop;
    return top;
  };

  // The page behind an open case must not scroll. This is a class, not
  // :has(.portal[open]), because of its timing: WebKit (Safari's engine)
  // crashes when the lock goes off during the closing transition, so it goes
  // off just before.
  const lockPage = (on) => document.documentElement.classList.toggle("case-open", on);

  /* ---------- Drawing a case ---------- */
  const section = (title, body, className = "") => `
    <section class="study ${className}">
      <h3 class="study__title">${title}</h3>
      <div class="study__body">${body}</div>
    </section>`;

  const pairs = (list, className) => `
    <dl class="${className}">${list.map(([name, text]) => `
      <div data-rise><dt>${escapeHTML(name)}</dt><dd>${escapeHTML(text)}</dd></div>`).join("")}
    </dl>`;

  const flowHTML = (flow) => `
    <ol class="flow">${flow.map((step) => `
      <li class="flow__step${step.key ? " is-key" : ""}" data-rise>
        <p class="flow__name">${escapeHTML(step.name)}</p>
        <div>
          <p class="flow__what">${escapeHTML(step.what)}</p>
          ${step.key ? `<p class="flow__key">${escapeHTML(step.key)}</p>` : ""}
        </div>
        <ul class="flow__parts" aria-label="Made with">${step.parts.map((part) => `<li>${escapeHTML(part)}</li>`).join("")}</ul>
      </li>`).join("")}
    </ol>`;

  // The picture that is on the card right now, unless it is a phone
  // screenshot: those are too narrow for the large frame.
  function leadIndex(project) {
    const viewer = card(project.id)?.querySelector("[data-viewer]");
    const index = viewer ? viewerIndex(viewer) : 0;
    return shotsOf(project)[index]?.phone ? 0 : index;
  }

  function pictureHTML(project, index) {
    const shot = shotsOf(project)[index];
    if (!shot) {
      const panel = PANELS[project.panel];
      return `<div class="portal__picture portal__picture--sheet sheet"><div class="sheet__body">${panel.html()}</div></div>
        <p class="portal__caption">${escapeHTML(panel.caption)}</p>`;
    }
    // The card's copy is already loaded: it fills the frame until the
    // large one arrives, so the frame is never empty.
    const ready = cardPicture(project.id)?.currentSrc;
    const style = [ready ? `background-image: url('${escapeHTML(ready)}')` : "", project.stage ? `background-color: ${escapeHTML(project.stage)}` : ""].filter(Boolean).join("; ");
    return `
      <button class="portal__picture" type="button" data-portal-shot="${index}" style="${style}" aria-label="Open the screenshot full size: ${escapeHTML(shot.caption)}">
        ${imageHTML(shot, "portal__image", "(min-width: 80rem) 1200px, 94vw").replace('loading="lazy"', 'loading="eager"')}
      </button>
      <p class="portal__caption">${escapeHTML(shot.caption)}</p>`;
  }

  function shotsHTML(project, index) {
    const shots = shotsOf(project);
    if (shots.length < 2) return "";
    return section("More screens", `
      <ul class="screens">${shots.map((shot, i) => (i === index ? "" : `
        <li class="${shot.phone ? "is-phone" : ""}" data-rise>
          <button type="button" data-portal-shot="${i}" aria-label="Open the screenshot full size: ${escapeHTML(shot.caption)}">
            ${imageHTML(shot, "screens__image", shot.phone ? "240px" : "(min-width: 64rem) 420px, 90vw")}
          </button>
          <p>${escapeHTML(shot.caption)}</p>
        </li>`)).join("")}
      </ul>`);
  }

  function draw(id) {
    const project = projectById(id);
    const study = STUDIES[id];
    const ids = listed();
    const place = ids.indexOf(id);
    const index = leadIndex(project);
    // Links that point into the page behind make no sense in here.
    const links = linksHTML({ ...project, moreLinks: (project.moreLinks ?? []).filter((link) => !link.href.startsWith("#")) });
    const next = ids.length > 1 ? projectById(ids[(place + 1) % ids.length]) : null;
    const tags = (project.tags ?? []).map((tag) => `<li class="project-card__tech">${escapeHTML(tag)}</li>`).join("");

    dialog.querySelector(".portal__count").textContent = place < 0 ? "" : `${place + 1} of ${ids.length}`;
    dialog.querySelector(".portal__page").innerHTML = `
      <header class="portal__head">
        <p class="portal__kind" ${enter(1)}>${escapeHTML(project.kind ?? "")}</p>
        <h2 class="portal__title" id="portal-title" tabindex="-1">${escapeHTML(project.title)}</h2>
        <div class="portal__intro">
          <p class="portal__lead" ${enter(2)}>${escapeHTML(study.overview)}</p>
          <div ${enter(3)}>${links}${project.note ? `<p class="project-card__note">${escapeHTML(project.note)}</p>` : ""}</div>
        </div>
      </header>
      ${pictureHTML(project, index)}
      <div class="portal__why">
        <section data-rise><h3 class="study__title">The problem</h3><p>${escapeHTML(study.problem)}</p></section>
        <section data-rise><h3 class="study__title">What I built</h3><p>${escapeHTML(study.solution)}</p></section>
      </div>
      ${section("Key features", pairs(study.features, "features"))}
      ${study.flow ? section("How it fits together", flowHTML(study.flow)) : ""}
      ${project.steps ? section("Week by week", pairs(project.steps, "pairs")) : ""}
      ${section("What was hard", pairs(study.challenges, "pairs"))}
      ${section("Decisions, and why", pairs(study.decisions, "pairs"))}
      ${shotsHTML(project, index)}
      ${tags ? section("Built with", `<ul class="project-card__tech-list">${tags}</ul>`) : ""}
      ${study.limits ? section("Limits", `<p class="study__text">${escapeHTML(study.limits)}</p>`) : ""}
      <footer class="portal__foot">
        <p class="portal__source">Facts on this page: ${escapeHTML(study.source)}.</p>
        ${links}
        ${next ? `
        <a class="portal__next" href="${PREFIX}${escapeHTML(next.id)}" data-portal-next>
          <span>Next project</span>
          <strong>${escapeHTML(next.title)}</strong>
          ${icon("arrow")}
        </a>` : ""}
      </footer>`;
    const onward = dialog.querySelector(".portal__onward");
    onward.hidden = !next;
    if (next) {
      onward.href = PREFIX + next.id;
      onward.querySelector(".visually-hidden").textContent = ` project: ${next.title}`;
    }
    dialog.scrollTop = 0;
    document.title = `${project.title}, case study · Shubham Bhavar`;
    current = id;
  }

  function build() {
    dialog = document.createElement("dialog");
    dialog.className = "portal";
    dialog.setAttribute("aria-labelledby", "portal-title");
    dialog.innerHTML = `
      <div class="portal__bar">
        <p class="portal__where">Case study <span class="portal__count"></span></p>
        <a class="portal__key portal__onward" data-portal-next aria-keyshortcuts="Enter"><span>Next<span class="visually-hidden"></span></span><kbd aria-hidden="true">Enter</kbd></a>
        <button class="portal__key portal__close" type="button" data-portal-close><span>Close</span><kbd aria-hidden="true">Esc</kbd>${icon("close")}</button>
        <span class="portal__progress" aria-hidden="true"></span>
      </div>
      <article class="portal__page"></article>`;
    document.body.append(dialog);

    dialog.addEventListener("click", (event) => {
      const next = event.target.closest("[data-portal-next]");
      const shot = event.target.closest("[data-portal-shot]");
      if (event.target.closest("[data-portal-close]")) close();
      else if (shot) openLightbox({ id: current, index: Number(shot.dataset.portalShot), opener: shot });
      else if (next && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        event.preventDefault();
        event.stopPropagation();
        goNext(next.hash.slice(PREFIX.length), event);
      }
    });
    // Enter: the next case study. A link or button that was reached with
    // the keyboard keeps its own Enter; so does a key that is held down,
    // because that is the one that opened this case. On the document,
    // since a click on plain text takes the focus out of the dialog.
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.repeat || event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (!current || !dialog.open || document.querySelector("dialog[open]:not(.portal)")) return;
      if (document.activeElement?.matches("a:focus-visible, button:focus-visible")) return;
      const next = dialog.querySelector(".portal__onward");
      if (next.hidden) return;
      event.preventDefault();
      goNext(next.hash.slice(PREFIX.length), event);
    });
    // Escape: play the way back instead of vanishing.
    dialog.addEventListener("cancel", (event) => {
      if (event.target !== dialog) return;
      event.preventDefault();
      close();
    });
    // The browser may close it without asking (a second Escape).
    dialog.addEventListener("close", (event) => {
      if (event.target === dialog && current) close({ closed: true });
    });
  }

  /* ---------- Opening ---------- */
  // Waits for a picture, but never long enough to feel slow.
  const ready = (image) => (image && !image.complete
    ? Promise.race([image.decode().catch(() => {}), new Promise((done) => { setTimeout(done, 250); })])
    : null);

  const parts = (id) => [
    [frameOf(id), "case-frame"],
    [cardPicture(id), "case-picture"],
    [cardTitle(id), "case-title"],
  ].filter(([element]) => onScreen(element));

  const portalParts = () => [
    [dialog, "case-frame"],
    [dialog.querySelector(".portal__picture"), "case-picture"],
    [dialog.querySelector(".portal__title"), "case-title"],
  ].filter(([element]) => onScreen(element));

  // From its card a case grows out of the picture; from any other link it
  // opens as a circle, like the jumps between sections.
  const fromCard = (id, opener) => !opener || Boolean(card(id)?.contains(opener));

  async function show(id, opener, event) {
    if (!STUDIES[id] || !projectById(id)) return false;
    if (!dialog) build();
    if (dialog.open) {
      if (current !== id) draw(id);
      return true;
    }
    const grows = fromCard(id, opener);
    openedFrom = { id, y: window.scrollY, place: opener ? placeOf(opener) : 0, opener };
    draw(id);
    await ready(dialog.querySelector(".portal__image"));
    await morph(grows ? "portal-open" : "portal-next", grows ? parts(id) : [], () => {
      dialog.classList.add("is-entering");
      dialog.showModal();
      lockPage(true);
      dialog.scrollTop = 0;
      dialog.querySelector(".portal__title").focus({ preventScroll: true });
      return grows ? portalParts() : [];
    }, event);
    return true;
  }

  // From a card: a new history entry, so Back closes the case.
  async function open(id, opener, event) {
    if (idFromHash() === id && dialog?.open) return;
    history.pushState({ portal: id }, "", PREFIX + id);
    pushed = true;
    if (!(await show(id, opener, event))) { pushed = false; history.back(); }
  }

  // The next case opens as a circle from the click, like every other
  // jump on this site; the address changes without a new entry.
  function goNext(id, event) {
    morph("portal-next", [], () => {
      draw(id);
      dialog.classList.remove("is-entering");
      history.replaceState({ portal: id }, "", PREFIX + id);
      dialog.querySelector(".portal__title").focus({ preventScroll: true });
    }, event);
  }

  /* ---------- Closing ---------- */
  function close({ closed = false } = {}) {
    if (!current) return;
    if (pushed) {
      pushed = false;
      if (closed) leave();
      history.back(); // popstate plays the way back
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      leave();
    }
  }

  function leave() {
    if (!current) return;
    const id = current;
    const back = openedFrom;
    current = "";
    document.title = siteTitle;
    const same = back?.id === id && back.opener?.isConnected;
    const shrinks = !same || fromCard(id, back.opener);
    const from = dialog.open && shrinks ? portalParts() : [];
    lockPage(false);
    // The row is shown at once: its own reveal must not play again.
    card(id)?.classList.add("is-in", "is-instant");
    morph(shrinks ? "portal-close" : "portal-leave", from, () => {
      dialog.classList.remove("is-entering");
      if (dialog.open) dialog.close();
      if (!same) revealProject(id);
      const target = card(id);
      // The same place as before; or the row of the project that was
      // read last, when that is another one.
      const goBack = () => {
        if (current) return; // another case was opened meanwhile
        // Sections above may have changed height in the meantime.
        if (same) window.scrollTo({ top: back.y + placeOf(back.opener) - back.place, behavior: "instant" });
        else target?.scrollIntoView({ block: "start", behavior: "instant" });
      };
      goBack();
      // Without a transition this runs before the browser restores its own
      // position for the Back button, so it has to be said once more.
      if (!document.documentElement.dataset.vt) requestAnimationFrame(goBack);
      const focus = same ? back.opener : target?.querySelector("[data-case-open], .project-card__link--case");
      focus?.focus({ preventScroll: true });
      return shrinks ? parts(id) : [];
    }).then(() => card(id)?.classList.remove("is-instant"));
    openedFrom = null;
  }

  // Back and Forward.
  window.addEventListener("popstate", () => {
    const id = idFromHash();
    if (id && STUDIES[id]) {
      pushed = Boolean(history.state?.portal);
      show(id, card(id)?.querySelector("[data-case-open], .project-card__link--case"));
    } else if (current) {
      pushed = false;
      leave();
    }
  });

  return { open, show, idFromHash };
}
