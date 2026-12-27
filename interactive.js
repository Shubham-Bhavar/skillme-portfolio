/* =========================================================
   Shubham Bhavar — interactive parts

   1. The studio: the lamp and the terminal on the desk
   2. The terminal: the prompt in the hero takes commands
   3. Role fit: matches a job description to the skills on the page

   Loaded with `defer` after script.js and uses its `projects`,
   `plural`, `applyTheme` and `saveTheme`. Text a visitor types is
   only ever written with textContent, never as HTML.
   ========================================================= */

"use strict";

const page = document.documentElement;

// Moves to a section and puts the keyboard there too.
function goTo(id, focusTarget) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView();
  keepAim(id);
  const target = focusTarget || section.querySelector("h2, h3") || section;
  if (!target.matches("a, button, input, textarea, select") && !target.hasAttribute("tabindex")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

// Some sections get taller after the page has loaded (the role check,
// the live repositories). If that happens just after a jump to a section
// below them, go to it again, unless the visitor has started scrolling.
let aim = null;
let behavior = "auto";
function keepAim(id, how = "auto") {
  behavior = how;
  aim = id ? document.getElementById(id) : null;
  const mine = aim;
  setTimeout(() => { if (aim === mine) aim = null; }, 5000);
}
["wheel", "touchmove", "keydown", "pointerdown"].forEach((type) => {
  window.addEventListener(type, () => { aim = null; }, { passive: true });
});
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) keepAim(link.hash.slice(1));
});
// Someone who opens a section address goes straight there.
if (location.hash) {
  keepAim(location.hash.slice(1), "instant");
  aim?.scrollIntoView({ behavior });
}
if ("ResizeObserver" in window) {
  new ResizeObserver(() => aim?.scrollIntoView({ behavior })).observe(document.querySelector("main"));
}

// Setup that measures or builds a lot waits until the browser is free,
// so it does not hold up the first taps on a phone.
function whenIdle(task) {
  if ("requestIdleCallback" in window) requestIdleCallback(task, { timeout: 1500 });
  else setTimeout(task, 200);
}

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}


/* =========================================================
   1. THE STUDIO
   The rings and tiles are placed in the page (percent of the
   picture); here the lamp switches and the terminal opens.
   ========================================================= */
const studio = document.querySelector(".studio");
const lamp = document.querySelector("[data-spot-lamp]");
lamp?.addEventListener("click", () => {
  const off = studio.classList.toggle("is-lamp-off");
  lamp.setAttribute("aria-pressed", String(!off));
});

const termPanel = document.querySelector("[data-term-panel]");
const termOpener = document.querySelector("[data-term-open]");
function toggleTerminal(open) {
  if (!termPanel || termPanel.hidden === !open) return;
  termPanel.hidden = !open;
  termOpener.setAttribute("aria-expanded", String(open));
  if (open) document.querySelector("#term-input").focus({ preventScroll: true });
  else termOpener.focus({ preventScroll: true });
}
termOpener?.addEventListener("click", () => toggleTerminal(termPanel.hidden));
document.querySelector("[data-term-close]")?.addEventListener("click", () => toggleTerminal(false));
termPanel?.addEventListener("keydown", (event) => { if (event.key === "Escape") toggleTerminal(false); });

function switchTheme() {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  saveTheme(next);
  return next;
}


/* =========================================================
   2. THE TERMINAL
   Each command returns the lines to print: a string, or an object
   { text, href } for a link. Commands that move the page do so
   after printing.
   ========================================================= */
const term = document.querySelector("[data-term]");
const termForm = document.querySelector("[data-term-form]");
const termChips = document.querySelector("[data-term-chips]");

const SECTIONS = ["fit", "about", "activity", "projects", "repos", "skills", "achievements", "experience", "contact"];

function findProject(query) {
  const wanted = query.toLowerCase();
  if (/^\d+$/.test(wanted)) return projects[Number(wanted) - 1];
  return wanted ? projects.find((project) => project.id.includes(wanted) || project.title.toLowerCase().includes(wanted)) : undefined;
}

const commands = {
  help: {
    about: "list the commands",
    run: () => Object.entries(commands).filter(([, command]) => command.about).map(([name, command]) => `${name.padEnd(9)} ${command.about}`),
  },
  projects: {
    about: "list my projects",
    run: () => [...projects.map((project, index) => `${index + 1}  ${project.title}`), "open 1 shows the first one"],
  },
  open: {
    about: "open a project, by name or number",
    run: (query) => {
      const project = findProject(query);
      if (!project) return [query ? `open: no project called ${query}` : "open: which project? Try open giftgenius"];
      jump(`project-${project.id}`);
      const lines = [project.title, `${project.tags.slice(0, 4).join(", ")}`];
      if (project.link) lines.push({ text: "live demo", href: project.link });
      if (project.github) lines.push({ text: "source code", href: project.github });
      return lines;
    },
  },
  skills: {
    about: "find where I used a skill",
    run: (query) => {
      const all = readSkills();
      if (!query) return [...document.querySelectorAll(".keycap__name")].map((key) => key.textContent).concat("skills docker looks one up");
      const skill = all.find(({ name }) => name.toLowerCase() === query.toLowerCase())
        || all.find(({ name }) => name.toLowerCase().includes(query.toLowerCase()));
      if (!skill) return [`skills: ${query} is not on this page yet`];
      return [skill.name, skill.note || "I know it, without a project here"];
    },
  },
  fit: { about: "check me against your role", run: () => { jump("fit"); return ["opening the role check"]; } },
  resume: {
    about: "download my CV",
    run: () => { document.querySelector(".hero__link--cv").click(); return ["downloading Shubham-Bhavar-Resume.pdf"]; },
  },
  contact: {
    about: "write to me",
    run: () => { setTimeout(() => goTo("contact-form", document.querySelector("#cf-name")), 350); return ["shubhambhavar108@gmail.com"]; },
  },
  theme: { about: "switch day and night", run: () => [`theme: ${switchTheme()}`] },
  clear: { about: "empty the terminal", run: () => null },

  // Not in the help list, but they work.
  whoami: { run: () => ["shubham-bhavar", document.querySelector(".hero__who > span").textContent.trim()] },
  ls: { run: () => projects.map((project) => project.id) },
  pwd: { run: () => ["/home/shubham/projects"] },
  date: { run: () => [new Date().toString()] },
  echo: { run: (text) => [text] },
  cd: { run: (query) => goCommand(query) },
  goto: { run: (query) => goCommand(query) },
  github: { run: () => [{ text: "github.com/Shubham-Bhavar", href: GITHUB }] },
  linkedin: { run: () => [{ text: "linkedin.com/in/shubhambhavar-", href: "https://www.linkedin.com/in/shubhambhavar-/" }] },
  sudo: {
    run: (text) => {
      if (!/^hire\b/i.test(text)) return ["shubham is not in the sudoers file. Try sudo hire shubham"];
      return ["Access granted.", ...commands.contact.run()];
    },
  },
};

function jump(id) {
  setTimeout(() => goTo(id), 350);
}
function goCommand(query) {
  const id = query.toLowerCase().replace(/^#|\/$/g, "");
  if (SECTIONS.includes(id)) {
    jump(id);
    return [`going to ${id}`];
  }
  if (findProject(query)) return commands.open.run(query);
  return [`sections: ${SECTIONS.join(", ")}`];
}

if (term && termForm) {
  const input = termForm.querySelector("input");
  const history = [];
  let at = 0;

  const print = (line, className) => {
    const row = make("p", `term__line ${className}`);
    if (typeof line === "string") {
      row.textContent = line;
    } else {
      const link = make("a", "term__link", line.text);
      link.href = line.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.append(make("span", "visually-hidden", " (opens in a new tab)"));
      row.append(link);
    }
    term.append(row);
  };

  const run = (text) => {
    const line = text.trim();
    if (!line) return;
    history.push(line);
    at = history.length;
    const [name, ...rest] = line.split(/\s+/);
    const key = name.toLowerCase();
    const command = Object.hasOwn(commands, key) ? commands[key] : null;
    const prompt = make("p", "term__line is-typed");
    prompt.append(make("span", "term__prompt", "$"), ` ${line}`);
    term.append(prompt);
    const output = command ? command.run(rest.join(" ")) : [`${name}: command not found. Type help`];
    if (output === null) term.replaceChildren();
    else output.forEach((item) => print(item, "term__line--out is-typed"));
    term.scrollTop = term.scrollHeight;
  };

  termForm.hidden = false;
  termChips.hidden = false;
  termForm.addEventListener("submit", (event) => {
    event.preventDefault();
    run(input.value);
    input.value = "";
  });
  // Up and down go through the commands already typed.
  input.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    at = Math.max(0, Math.min(history.length, at + (event.key === "ArrowUp" ? -1 : 1)));
    input.value = history[at] || "";
  });
  termChips.addEventListener("click", (event) => {
    const chip = event.target.closest("button");
    if (chip) run(chip.textContent);
  });
}


/* =========================================================
   3. ROLE FIT
   The skills and their proof are read from the Skills section, so
   they are written once. SKILL_WORDS adds how job descriptions
   spell each one, and the project that shows it.
   ========================================================= */
const SKILL_WORDS = {
  "Java": { words: [/\bjava\b(?!\s*-?script)/i], project: "giftgenius" },
  "SQL": { words: [/\bsql\b/i], project: "giftgenius" },
  "JavaScript": { words: [/\bjava\s?script\b/i, /\bES6\b/, /(?<![.\w])JS\b/], project: "portfolio" },
  "Python": { words: [/\bpython\b/i], project: "buy-or-wait" },
  "C++": { words: [/\bc\+\+/i, /\bcpp\b/i] },
  "C": { words: [/(?<![\w+#.&'’-])(?<!\b(?:vitamin|series|grade|class|plan|level) )C(?=\s*(?:[,/();:]|and\b|or\b|programming|language|\.(?!\w)|$))/m] },
  "Spring Boot": { words: [/\bspring\s?-?boot\b/i], project: "giftgenius" },
  "Spring Framework": { words: [/\bSpring\b(?!\s*-?(?:[Bb]oot|[Ss]ecurity|[Dd]ata|[Cc]loud|[Bb]reak|[Ss]emester|[Ii]ntern|[Tt]erm|\d))/, /\bspring (?:framework|mvc)\b/i] },
  "Spring Security": { words: [/\bspring security\b/i], project: "giftgenius" },
  "Spring Data JPA / Hibernate": { words: [/\bJPA\b/i, /\bhibernate\b/i, /\bspring data\b/i, /\bORM\b/], project: "giftgenius" },
  "REST APIs": { words: [/\bREST\b/, /\brestful\b/i, /\brest[ -]apis?\b/i, /\bAPI (?:design|development)\b/i], project: "giftgenius" },
  "Flask": { words: [/\bflask\b/i], project: "scamshield-ai" },
  "React": { words: [/\bReact\b(?!\s+Native)/, /\breact\.?js\b/i, /\breact\b(?=\s*[,/&])/], project: "giftgenius" },
  "Vite": { words: [/\bvite\b/i], project: "giftgenius" },
  "HTML5": { words: [/\bhtml5?\b/i], project: "portfolio" },
  "CSS3": { words: [/\bcss3?\b/i], project: "portfolio" },
  "Responsive design": { words: [/\bresponsive\b/i], project: "portfolio" },
  "MySQL": { words: [/\bmysql\b/i], project: "giftgenius" },
  "SQLite": { words: [/\bsqlite\b/i], project: "geni-ai" },
  "Schema design": { words: [/\b(?:schema|database) design\b/i, /\bdata model/i], project: "giftgenius" },
  "Query optimization": { words: [/\bquery (?:optimi[sz]ation|tuning|performance)\b/i] },
  "DBMS": { words: [/\bR?DBMS\b/i, /\brelational databases?\b/i] },
  "JUnit": { words: [/\bjunit\b/i, /\bunit test/i], project: "giftgenius" },
  "Postman": { words: [/\bpostman\b/i] },
  "Code review": { words: [/\bcode reviews?\b/i] },
  "Git & GitHub": { words: [/\bgit\b/i, /\bgithub\b(?!\s+(?:actions|pages))/i, /\bversion control\b/i], section: "repos" },
  "Maven": { words: [/\bmaven\b/i], project: "giftgenius" },
  "Docker": { words: [/\bdocker\b/i], project: "giftgenius" },
  "GitHub Actions": { words: [/\bgithub actions\b/i, /\bCI\b/], project: "giftgenius" },
  "Vercel": { words: [/\bvercel\b/i], project: "axon-ai" },
  "Railway": { words: [/\brailway\b/i], project: "scamshield-ai" },
  "GitHub Pages": { words: [/\bgithub pages\b/i], project: "portfolio" },
  "Ollama": { words: [/\bollama\b/i], project: "geni-ai" },
  "AI agents": { words: [/\bai agents?\b/i, /\bagentic\b/i], project: "buy-or-wait" },
  "Language model APIs": { words: [/\bLLMs?\b/i, /\blanguage models?\b/i, /\bgenerative ai\b/i], project: "buy-or-wait" },
  "Prompt engineering": { words: [/\bprompt(?:ing| engineering| design)\b/i] },
  "AI-assisted development": { words: [/\bai[- ]assisted\b/i, /\bcopilot\b/i] },
  "Object-oriented programming": { words: [/\bobject[- ]oriented\b/i, /\bOOPs?\b/] },
  "Data structures & algorithms": { words: [/\bdata structures?\b/i, /\balgorithms?\b/i, /\bDSA\b/], project: "dsa" },
  "Problem solving": { words: [/\bproblem[- ]solv/i] },
};

// Listed on the page as "Currently learning".
const LEARNING = { "Microservices": /\bmicro-?services?\b/i, "Spring Cloud": /\bspring cloud\b/i };

// Common requirements that are not on this page. Named, not hidden.
const NOT_SHOWN = {
  "TypeScript": /\btypescript\b/i, "Node.js": /\bnode(?:\.?js)?\b/i, "Express": /\bexpress(?:\.?js)\b/i, "Next.js": /\bnext\.?js\b/i,
  "Angular": /\bangular\b/i, "Vue": /\bvue(?:\.?js)?\b/i, "Redux": /\bredux\b/i, "Tailwind CSS": /\btailwind\b/i, "Bootstrap": /\bbootstrap\b/i, "jQuery": /\bjquery\b/i,
  "React Native": /\breact native\b/i, "Flutter": /\bflutter\b/i, "Android": /\bandroid\b/i, "Kotlin": /\bkotlin\b/i, "Swift": /\bSwift\b/,
  "C#": /\bc#/i, ".NET": /\.net\b/i, "PHP": /\bphp\b/i, "Laravel": /\blaravel\b/i, "Ruby": /\bruby\b/i, "Go": /\bgolang\b|\bGo\b(?=\s*[,/)])/, "Rust": /\bRust\b/, "Scala": /\bscala\b/i,
  "Django": /\bdjango\b/i, "FastAPI": /\bfastapi\b/i, "GraphQL": /\bgraphql\b/i, "PostgreSQL": /\bpostgres(?:ql)?\b/i, "MongoDB": /\bmongo(?:db)?\b/i, "Oracle": /\boracle\b/i, "Redis": /\bredis\b/i, "Elasticsearch": /\belastic\s?search\b/i,
  "Kafka": /\bkafka\b/i, "RabbitMQ": /\brabbitmq\b/i, "AWS": /\baws\b|\bamazon web services\b/i, "Azure": /\bazure\b/i, "Google Cloud": /\bgcp\b|\bgoogle cloud\b/i, "Kubernetes": /\bkubernetes\b|\bk8s\b/i, "Jenkins": /\bjenkins\b/i, "Terraform": /\bterraform\b/i, "Linux": /\blinux\b/i,
  "Gradle": /\bgradle\b/i, "Selenium": /\bselenium\b/i, "Cypress": /\bcypress\b/i, "Jest": /\bjest\b/i, "Playwright": /\bplaywright\b/i, "Jira": /\bjira\b/i, "Figma": /\bfigma\b/i, "Agile": /\bagile\b|\bscrum\b/i,
  "Machine learning": /\bmachine learning\b/i, "Deep learning": /\bdeep learning\b/i, "PyTorch": /\bpytorch\b/i, "TensorFlow": /\btensorflow\b/i, "Pandas": /\bpandas\b/i, "NumPy": /\bnumpy\b/i, "LangChain": /\blangchain\b/i, "RAG": /\bRAG\b|\bretrieval[- ]augmented\b/i, "Spark": /\bapache spark\b|\bpyspark\b/i, "Power BI": /\bpower bi\b/i,
};

const SAMPLE_ROLES = {
  java: {
    name: "Java backend intern",
    text: "Java backend intern. You will build REST APIs with Java and Spring Boot, store data in MySQL through JPA/Hibernate, and write JUnit tests. You know object-oriented programming, data structures and Git. Docker, Maven, microservices or AWS are a plus.",
  },
  fullstack: {
    name: "Full stack intern",
    text: "Full stack developer intern. You will build responsive pages in React, JavaScript, HTML and CSS, connect them to REST APIs in Spring Boot, and work with a SQL database. We use Git, code reviews and GitHub Actions. TypeScript, Docker or MongoDB are a plus.",
  },
  ai: {
    name: "Python and AI intern",
    text: "Python and AI intern. You will build AI agents on top of LLMs, write prompts, and serve them with Flask REST APIs. You know Python, SQL and Git, and you like problem solving. FastAPI, LangChain or PyTorch are a plus.",
  },
};

let skillCache = null;
function readSkills() {
  skillCache ??= [...document.querySelectorAll(".panel .skill")].map((element) => ({
    name: element.textContent.trim(),
    note: element.dataset.note || "",
  }));
  return skillCache;
}

function matchRole(text) {
  const shown = [], known = [];
  for (const skill of readSkills()) {
    const entry = SKILL_WORDS[skill.name];
    if (!entry?.words.some((word) => word.test(text))) continue;
    (skill.note ? shown : known).push({ ...skill, ...entry });
  }
  const names = (list) => Object.entries(list).filter(([, word]) => word.test(text)).map(([name]) => ({ name }));
  // "3+ years" or "2-4 years of experience", but not "founded 20 years ago".
  const years = [...text.matchAll(/(\d{1,2})\s*(?:(?:-|–|to)\s*\d{1,2})?\s*(\+)?\s*(?:years?|yrs?)\b([^.\n]{0,40})/gi)]
    .filter(([, , plus, after]) => plus || /experience/i.test(after)).map((found) => Number(found[1]));
  return { shown, known, learning: names(LEARNING), missing: names(NOT_SHOWN), years: Math.max(0, ...years) };
}

const fit = document.querySelector("[data-fit]");
if (fit) {
  const form = fit.querySelector("[data-fit-form]");
  const area = form.querySelector("textarea");
  const samples = [...form.querySelectorAll("[data-fit-sample]")];
  const part = (name) => fit.querySelector(`[data-fit-${name}]`);
  const headline = part("headline");
  let role = { name: "", asked: [] };
  let drafted = "";

  // Skills with a project: the name, the proof, and a way to see it.
  const proofList = (skills) => {
    const list = make("ul", "fit__proofs");
    for (const { name, note, project, section } of skills) {
      const item = make("li", "fit__proof");
      item.append(make("span", "fit__skill", name), make("span", "fit__why", note));
      if (project || section) {
        const link = make("a", "fit__see", project ? projects.find(({ id }) => id === project).title : "My repos");
        link.href = project ? `#project-${project}` : `#${section}`;
        item.append(link);
      }
      list.append(item);
    }
    // On a phone the first five are enough to judge; the rest opens on demand.
    const rest = [...list.children].slice(5);
    if (rest.length < 2 || !window.matchMedia("(max-width: 47.99rem)").matches) return list;
    rest.forEach((item) => { item.hidden = true; });
    const more = make("button", "button button--ghost fit__more", `Show ${rest.length} more`);
    more.type = "button";
    more.addEventListener("click", () => {
      rest.forEach((item) => { item.hidden = false; });
      more.remove();
      const link = rest[0].querySelector("a") || rest[0];
      link.focus({ preventScroll: true });
    });
    const wrap = make("div", "fit__short");
    wrap.append(list, more);
    return wrap;
  };
  const chipList = (skills, className) => {
    const list = make("ul", "fit__chiplist");
    skills.forEach(({ name }) => list.append(make("li", `fit__chip ${className}`, name)));
    return list;
  };

  const show = (text, name) => {
    const { shown, known, learning, missing, years } = matchRole(text);
    const have = shown.length + known.length;
    const total = have + learning.length + missing.length;
    role = { name, asked: [...shown, ...known].map((skill) => skill.name) };

    part("source").textContent = name ? `Sample: ${name}` : "Your job description";
    headline.textContent = total ? `${have} of ${total} skills are here` : "No skills found in this text";
    part("status").textContent = total ? `${have} of ${total} skills in this role are on this page.` : "No skills found in this text.";

    const cells = [["is-shown", shown], ["is-known", known], ["is-learning", learning], ["is-missing", missing]];
    part("bar").replaceChildren(...cells.flatMap(([className, skills]) => skills.map(() => make("i", className))));

    const groups = [
      ["Shown in my work", shown, proofList],
      ["I know it, without a project here", known, (skills) => chipList(skills, "is-known")],
      ["Learning now", learning, (skills) => chipList(skills, "is-learning")],
      ["Not shown here yet", missing, (skills) => chipList(skills, "is-missing")],
    ].filter(([, skills]) => skills.length).map(([title, skills, render]) => {
      const group = make("section", "fit__group");
      group.append(make("h4", "fit__group-title", title), render(skills));
      return group;
    });
    if (!total) groups.push(make("p", "fit__empty", "Paste the part of the job description that lists the requirements, such as Java, React or SQL."));
    part("groups").replaceChildren(...groups);

    // Honest about seniority: a student fits internships and first jobs.
    const note = part("note");
    note.hidden = years < 2;
    note.textContent = years < 2 ? "" : `This role asks for ${years} or more years of experience. I am a diploma student looking for internships and first roles, so a junior opening would suit us both better.`;
    part("actions").hidden = !have;
  };

  const press = (id) => samples.forEach((sample) => sample.setAttribute("aria-pressed", String(sample.dataset.fitSample === id)));

  samples.forEach((sample) => sample.addEventListener("click", () => {
    const { name, text } = SAMPLE_ROLES[sample.dataset.fitSample];
    area.value = text;
    press(sample.dataset.fitSample);
    show(text, name);
  }));
  area.addEventListener("input", () => press(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!area.value.trim()) {
      area.focus();
      part("status").textContent = "Paste a job description first.";
      return;
    }
    const sample = Object.entries(SAMPLE_ROLES).find(([, { text }]) => text === area.value);
    press(sample?.[0] || "");
    show(area.value, sample?.[1].name || "");
    // One column: the result is below the form, so go to it.
    if (headline.getBoundingClientRect().top > window.innerHeight * 0.75) headline.scrollIntoView({ block: "start" });
    headline.focus({ preventScroll: true });
  });

  part("write").addEventListener("click", () => {
    const message = document.querySelector("#cf-message");
    const skills = role.asked.slice(0, 6).join(", ");
    // Never overwrite something the visitor wrote themselves.
    if (!message.value.trim() || message.value === drafted) {
      drafted = `Hello Shubham, we have a role${role.name ? ` (${role.name})` : ""} that asks for ${skills}. I would like to talk about it.`;
      message.value = drafted;
      message.dispatchEvent(new Event("input", { bubbles: true }));
    }
    goTo("contact-form", document.querySelector("#cf-name"));
  });

  fit.hidden = false;
  const showSample = () => {
    // Unless the visitor was quicker.
    if (headline.textContent !== "Result") return;
    show(SAMPLE_ROLES.java.text, SAMPLE_ROLES.java.name);
    press("java");
  };
  // The result makes this section taller. A link to a place further down
  // needs that height first, or it stops short.
  document.addEventListener("click", (event) => {
    if (event.target.closest('a[href^="#"]')) showSample();
  }, { capture: true });
  if (location.hash) showSample();
  else if ("IntersectionObserver" in window) {
    // Built a screen before it is needed, not during the opening.
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      showSample();
    }, { rootMargin: "100% 0px" });
    near.observe(fit);
  } else whenIdle(showSample);
}

