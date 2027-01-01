/* =========================================================
   Shubham Bhavar — walkthroughs

   1. Steps: Back, Next step and the counter, shared by both
   2. One GiftGenius order (#giftgenius): five tabs and a parcel
   3. One solution (#practice): First Missing Positive, run here
      on the chosen row, with the working line marked

   Nothing moves until the visitor asks for it. All text is in
   index.html or written with textContent.
   ========================================================= */

/* ---------- 1. Steps ---------- */
// `show(at)` draws one step; `total()` says how many there are.
function stepper(board, total, show) {
  const back = board.querySelector("[data-walk-back]");
  const next = board.querySelector("[data-walk-next]");
  const count = board.querySelector("[data-walk-count]");
  let at = 0;

  function go(to) {
    at = Math.max(0, Math.min(to, total() - 1));
    const last = at === total() - 1;
    // A disabled button would drop the keyboard focus.
    if (at === 0 && document.activeElement === back) next.focus({ preventScroll: true });
    back.disabled = at === 0;
    next.textContent = last ? "Start again" : "Next step";
    count.textContent = `${at + 1} of ${total()}`;
    show(at);
  }
  back.addEventListener("click", () => go(at - 1));
  next.addEventListener("click", () => go(at === total() - 1 ? 0 : at + 1));
  return go;
}


/* ---------- 2. One GiftGenius order ---------- */
const order = document.querySelector('[data-walk="order"]');
if (order) {
  const tabs = [...order.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const go = stepper(order, () => tabs.length, (at) => {
    order.style.setProperty("--at", at);
    tabs.forEach((tab, index) => {
      tab.setAttribute("aria-selected", String(index === at));
      tab.tabIndex = index === at ? 0 : -1;
      tab.classList.toggle("is-done", index < at);
      panels[index].classList.toggle("is-on", index === at);
    });
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => go(index));
    tab.addEventListener("keydown", (event) => {
      const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const target = (to + tabs.length) % tabs.length;
      go(target);
      tabs[target].focus({ preventScroll: true });
    });
  });
}


/* ---------- 3. One solution ---------- */
const ROWS = [[3, 4, -1, 1], [2, 2, 1, 5, 3], [4, 3, 2, 1]];
const say = (number) => String(number).replace("-", "\u2212");

// Runs the solution on a row and keeps a picture of every step:
// `tiles` is which tile stands in each place, `lines` the lines of
// code at work (counted from 0), `at` the place the program looks at.
function run(row) {
  const nums = [...row];
  const n = nums.length;
  const tiles = row.map((_, index) => index);
  const steps = [];
  const keep = (text, lines, more) => steps.push({ text, lines, tiles: [...tiles], ...more });

  keep(`${n} numbers, so the answer is somewhere from 1 to ${n + 1}. Every number from 1 to ${n} has a place of its own.`, [0, 1]);
  let i = 0;
  while (i < n) {
    const value = nums[i];
    const home = value - 1;
    if (value > 0 && value <= n && value !== nums[home]) {
      const other = nums[home];
      nums[i] = other;
      nums[home] = value;
      [tiles[i], tiles[home]] = [tiles[home], tiles[i]];
      keep(`${say(value)} belongs in place ${value}. It changes places with ${say(other)}.`, [6, 7, 8], { at: i, moved: [i, home] });
    } else {
      const why = value <= 0 ? `${say(value)} is not positive, so it has no place.`
        : value > n ? `${value} is more than ${n}, so it has no place.`
        : home === i ? `${value} is in its own place.`
        : `Place ${value} already holds a ${value}. This one is a copy.`;
      keep(`${why} On to the next.`, [9, 10], { at: i });
      i += 1;
    }
  }
  const wrong = nums.findIndex((value, index) => value !== index + 1);
  if (wrong < 0) {
    keep("Read the row from the left: every number is in its own place.", [13, 14]);
    keep(`So the smallest missing number is ${n + 1}.`, [18], { done: true });
  } else {
    keep(`Read the row from the left. Place ${wrong + 1} holds ${say(nums[wrong])}, not ${wrong + 1}.`, [13, 14], { at: wrong });
    keep(`So the smallest missing number is ${wrong + 1}.`, [15], { at: wrong, missing: wrong, done: true });
  }
  return steps;
}

const solution = document.querySelector('[data-walk="solution"]');
if (solution) {
  const part = (name) => solution.querySelector(`[data-walk-${name}]`);
  const lines = [...solution.querySelectorAll(".walk__line")];
  const rowBox = part("row");
  const message = part("message");
  let row, steps, tiles, places;

  const make = (className, text) => {
    const element = document.createElement("span");
    element.className = className;
    element.textContent = text;
    return element;
  };

  const go = stepper(solution, () => steps.length, (at) => {
    const step = steps[at];
    step.tiles.forEach((tile, place) => {
      const element = tiles[tile];
      element.style.setProperty("--x", place);
      element.classList.toggle("is-home", row[tile] === place + 1);
      element.classList.toggle("is-moved", Boolean(step.moved?.includes(place)));
    });
    places.forEach((place, index) => {
      place.classList.toggle("is-at", step.at === index);
      place.classList.toggle("is-missing", step.missing === index);
    });
    lines.forEach((line, index) => line.classList.toggle("is-now", step.lines.includes(index)));
    rowBox.setAttribute("aria-label", `The row now: ${step.tiles.map((tile) => say(row[tile])).join(", ")}`);
    message.textContent = step.text;
    message.classList.toggle("is-done", Boolean(step.done));
  });

  const choices = ROWS.map((numbers) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "project-filter";
    button.textContent = numbers.map(say).join("  ");
    button.setAttribute("aria-label", `Row ${numbers.map(say).join(", ")}`);
    button.addEventListener("click", () => load(numbers));
    return button;
  });

  function load(numbers) {
    row = numbers;
    steps = run(numbers);
    tiles = numbers.map((number) => make("row__tile", say(number)));
    places = numbers.map((_, index) => make("row__place", index + 1));
    rowBox.style.setProperty("--n", numbers.length);
    rowBox.replaceChildren(...tiles, ...places);
    choices.forEach((button, index) => button.setAttribute("aria-pressed", String(ROWS[index] === numbers)));
    go(0);
  }

  rowBox.setAttribute("role", "img");
  part("samples").replaceChildren(...choices);
  load(ROWS[0]);
}
