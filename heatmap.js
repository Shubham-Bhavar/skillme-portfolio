/* =========================================================
   Shubham Bhavar — GitHub contribution heatmap

   Draws data/contributions.json (a snapshot of my public GitHub
   calendar, refreshed daily by tools/sync-profile-data.mjs)
   as a grid of days, one column per week, for the last year, six
   months or 90 days, with four totals above it.

   Keyboard: the grid is one Tab stop; the arrow keys move between
   days (aria-activedescendant), and the readout below says the
   day and its count.
   ========================================================= */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
const LONG_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const short = (date) => `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
const long = (date) => `${date.getUTCDate()} ${LONG_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
const number = (n) => new Intl.NumberFormat("en-US").format(n);

export async function initHeatmap(element) {
  const grid = element.querySelector("[data-heatmap-grid]");
  const readout = element.querySelector("[data-heatmap-readout]");
  const stat = (name) => element.querySelector(`[data-stat="${name}"]`);
  let data;
  try {
    const response = await fetch(element.dataset.src);
    if (!response.ok) throw new Error(String(response.status));
    data = await response.json();
  } catch {
    readout.textContent = "The contribution data could not be loaded. See my GitHub profile instead.";
    return;
  }

  const days = data.days.map(([date, count, level]) => ({ date: parse(date), iso: date, count, level }));
  const snapshot = element.querySelector("[data-heatmap-snapshot]");
  if (snapshot) snapshot.textContent = short(parse(data.snapshot));

  let cells = [];
  let active = 0;

  function draw(range) {
    const shown = days.slice(-range);
    // Pad the first week so every column starts on a Sunday.
    const pad = shown[0].date.getUTCDay();
    const weeks = Math.ceil((pad + shown.length) / 7);
    grid.style.setProperty("--weeks", weeks);
    grid.innerHTML = "";

    // Month labels above the first week of each month.
    const months = document.createElement("div");
    months.className = "heatmap__months";
    months.setAttribute("aria-hidden", "true");
    let lastMonth = -1;
    shown.forEach((day, i) => {
      const column = Math.floor((pad + i) / 7);
      if (day.date.getUTCDate() <= 7 && day.date.getUTCMonth() !== lastMonth && day.date.getUTCDay() === 0) {
        lastMonth = day.date.getUTCMonth();
        const label = document.createElement("span");
        label.textContent = MONTHS[lastMonth];
        label.style.gridColumn = String(column + 1);
        months.append(label);
      }
    });
    grid.append(months);

    // Weekday labels on the left.
    const weekdays = document.createElement("div");
    weekdays.className = "heatmap__weekdays";
    weekdays.setAttribute("aria-hidden", "true");
    weekdays.innerHTML = "<span></span><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span>";
    grid.append(weekdays);

    // Seven rows (Sunday to Saturday) of day cells.
    const board = document.createElement("div");
    board.className = "heatmap__days";
    cells = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const row = document.createElement("div");
      row.setAttribute("role", "row");
      row.className = "heatmap__row";
      for (let column = 0; column < weeks; column += 1) {
        const index = column * 7 + weekday - pad;
        const day = shown[index];
        const cell = document.createElement("span");
        cell.className = "heatmap__day";
        cell.style.gridRow = String(weekday + 1);
        cell.style.gridColumn = String(column + 1);
        cell.style.setProperty("--c", column);
        if (day) {
          cell.setAttribute("role", "gridcell");
          cell.id = `day-${day.iso}`;
          cell.dataset.level = day.level;
          cell.dataset.index = String(cells.length);
          const text = `${day.count ? number(day.count) : "No"} contribution${day.count === 1 ? "" : "s"} on ${long(day.date)}`;
          cell.setAttribute("aria-label", text);
          cell.dataset.text = text;
          cells.push({ cell, day, column, weekday });
        } else {
          cell.classList.add("heatmap__day--empty");
          cell.setAttribute("aria-hidden", "true");
        }
        row.append(cell);
      }
      board.append(row);
    }
    // A finished animation still costs work on every cell whenever the page
    // changes, so the ripple is taken off after its last day.
    board.addEventListener("animationend", (event) => {
      if (event.target === cells.at(-1)?.cell) board.classList.add("is-still");
    });
    grid.append(board);

    // The four totals.
    const total = shown.reduce((sum, day) => sum + day.count, 0);
    const activeDays = shown.filter((day) => day.count > 0).length;
    let streak = 0;
    let run = 0;
    shown.forEach((day) => {
      run = day.count > 0 ? run + 1 : 0;
      streak = Math.max(streak, run);
    });
    const busiest = shown.reduce((best, day) => (day.count > best.count ? day : best), shown[0]);
    stat("total").textContent = number(total);
    stat("span").textContent = `${short(shown[0].date)} – ${short(shown.at(-1).date)}`;
    stat("active").textContent = number(activeDays);
    stat("of").textContent = `of ${number(shown.length)} days`;
    stat("streak").textContent = number(streak);
    stat("busiest").textContent = number(busiest.count);
    stat("busiest-date").textContent = short(busiest.date);

    active = cells.length - 1;
    grid.setAttribute("aria-activedescendant", cells[active].cell.id);
    grid.tabIndex = 0;
    element.classList.add("is-drawn");
    // On narrow screens the board scrolls: start at the latest weeks.
    const scroller = grid.parentElement;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }

  function focusDay(index) {
    if (!cells[index]) return;
    cells[active]?.cell.classList.remove("is-active");
    active = index;
    const { cell } = cells[active];
    cell.classList.add("is-active");
    grid.setAttribute("aria-activedescendant", cell.id);
    readout.textContent = cell.dataset.text;
  }

  grid.addEventListener("pointerover", (event) => {
    const cell = event.target.closest(".heatmap__day[data-index]");
    if (cell) readout.textContent = cell.dataset.text;
  });
  grid.addEventListener("click", (event) => {
    const cell = event.target.closest(".heatmap__day[data-index]");
    if (cell) focusDay(Number(cell.dataset.index));
  });
  grid.addEventListener("focus", () => focusDay(active));
  grid.addEventListener("blur", () => cells[active]?.cell.classList.remove("is-active"));
  grid.addEventListener("keydown", (event) => {
    const moves = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -Infinity, End: Infinity };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const move = moves[event.key];
    const next = move === -Infinity ? 0 : move === Infinity ? cells.length - 1 : active + move;
    focusDay(Math.min(cells.length - 1, Math.max(0, next)));
  });

  element.querySelectorAll("[data-range]").forEach((button) => {
    button.addEventListener("click", () => {
      element.querySelectorAll("[data-range]").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      draw(Number(button.dataset.range));
    });
  });

  draw(365);
}
