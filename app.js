const $ = (s) => document.querySelector(s),
  main = $("main"),
  { fmt, compile, flight, springs, collide, quadratic, stats } = Arc;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const subjects = [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Economics",
  ],
  tones = [
    ["#6a46dc", "#ece7ff"],
    ["#087f77", "#d9f6ef"],
    ["#c4521a", "#ffead9"],
    ["#2863d0", "#e0edff"],
    ["#bb387a", "#fce3f0"],
  ];
const tools = [
  [
    "graph",
    "Graphing calculator",
    0,
    "Plot functions, trace curves and compare values.",
    0,
  ],
  [
    "spring",
    "Spring lab",
    1,
    "Connect springs and measure how far they stretch.",
    1,
  ],
  [
    "shape",
    "Molecular shapes",
    2,
    "Explore bond angles and lone pairs in 3D.",
    2,
  ],
  [
    "calc",
    "Scientific calculator",
    0,
    "Calculate with powers, logs and trigonometry.",
    3,
  ],
  [
    "flight",
    "Projectile motion",
    1,
    "Launch a projectile and track its flight.",
    3,
  ],
  ["unit", "Unit circle", 0, "Connect angles to sine, cosine and tangent.", 4],
  [
    "moles",
    "Mole calculator",
    2,
    "Convert mass to moles and concentration.",
    1,
  ],
  [
    "vector",
    "Vector addition",
    0,
    "Add vectors and resolve their components.",
    0,
  ],
  [
    "slope",
    "Inclined planes",
    1,
    "Resolve forces and investigate friction.",
    2,
  ],
  [
    "atom",
    "Isotope abundance",
    2,
    "Find relative atomic mass from two isotopes.",
    0,
  ],
  [
    "quad",
    "Quadratic explorer",
    0,
    "Find roots, the vertex and the discriminant.",
    3,
  ],
  ["collision", "Collision lab", 1, "Compare momentum and kinetic energy.", 4],
  ["gas", "Ideal gases", 2, "Investigate pressure, volume and temperature.", 1],
  ["stats", "Statistics", 0, "Summarise data and inspect its distribution.", 0],
  [
    "inherit",
    "Genetic crosses",
    3,
    "Predict inheritance with a Punnett square.",
    1,
  ],
  ["sort", "Sorting visualiser", 4, "Step through comparisons and swaps.", 3],
  [
    "market",
    "Supply and demand",
    5,
    "Shift curves and find market equilibrium.",
    4,
  ],
];
const get = (id) => tools.find((t) => t[0] === id);
function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem("arclumea." + k)) ?? d;
  } catch {
    return d;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("arclumea." + k, JSON.stringify(v));
  } catch {
    $("header").title = "Storage unavailable. This session only.";
  }
}
let saved = read("saved", []),
  dark = read("dark", false),
  list = read("list", false),
  score = read("score", {}),
  filter = -1,
  query = "",
  frame,
  observer;
const bookmark = (id) =>
  `<button class="round ${saved.includes(id) ? "marked" : ""}" aria-label="${saved.includes(id) ? "Unsave" : "Save"} ${get(id)[1]}" aria-pressed="${saved.includes(id)}" onclick="mark('${id}',this)">${icon("save", 18)}</button>`;
function mark(id, el) {
  saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
  save("saved", saved);
  if (location.hash === "#saved") cards();
  else el.outerHTML = bookmark(id);
}
function header(route) {
  document.body.classList.toggle("dark", dark);
  $("header").innerHTML =
    `<div class="bar"><a class="brand" href="#home" onclick="clearSearch()">${svg('<path d="M2 33L17 4Q20 -1 23 4L38 33H29L20 15L11 33Z" fill="#6751ee"/><path d="M2 33Q12 19 33 18L36 24Q17 22 11 33Z" fill="#24b5aa"/>', 40, 37)}Arclumea</a><nav>${[
      ["home", "Toolkit", "home"],
      ["practice", "Practice", "book"],
      ["saved", "Saved", "save"],
    ]
      .map(
        ([k, n, i]) =>
          `<a href="#${k}" onclick="clearSearch()" class="${route === k ? "on" : ""}">${icon(i, 18)}${n}</a>`,
      )
      .join(
        "",
      )}</nav><label class="search">${icon("search", 18)}<input type="search" aria-label="Search tools" placeholder="Search tools…" value="${esc(query)}"><kbd>/</kbd></label><button class="round" aria-label="Toggle theme" onclick="theme()">${icon(dark ? "sun" : "moon", 21)}</button></div>`;
  const search = $(".search input");
  search.setAttribute("aria-keyshortcuts", "/");
  search.setAttribute("aria-label", "Search tools");
  search.title = "Press Enter to open the first result or Escape to clear";
  search.onkeydown = (e) => {
    if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      if (search.value) {
        search.value = "";
        search.dispatchEvent(new Event("input"));
      } else search.blur();
    }
    if (e.key === "Enter" && search.value.trim()) {
      e.preventDefault();
      document.querySelector(".library .card a")?.click();
    }
  };
  search.oninput = (e) => {
    query = e.target.value;
    if (!["home", "saved"].includes(route)) filter = -1;
    if (!["home", "saved"].includes(route)) {
      history.pushState(null, "", "#home");
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.onresize = null;
      const caret = search.selectionStart;
      header("home");
      $(".search input").setSelectionRange(caret, caret);
      $(".search input").focus();
    }
    home();
  };
}
function clearSearch() {
  query = "";
  filter = -1;
  if (["#home", "#saved", ""].includes(location.hash)) {
    $(".search input").value = "";
    home();
  }
}
function theme() {
  dark = !dark;
  save("dark", dark);
  header(location.hash.slice(1).split("/")[0] || "home");
  window.dispatchEvent(new Event("resize"));
}
function home() {
  let fav = location.hash === "#saved";
  main.innerHTML =
    (!fav && !query
      ? `<div class="hero">${scenery()}<div><div class="tag">${icon("spark", 17)} Featured lab</div><h1>Projectile motion</h1><p>Change the angle, launch and trace the flight.</p><a href="#flight">Open lab ${icon("arrow", 18)}</a></div></div>`
      : "") +
    `<div class="row between tools"><h2>${query ? "Search results" : fav ? "Saved tools" : "Explore tools"}</h2><div class="switch">${["home", "list"].map((x, i) => `<button aria-label="${i ? "List" : "Grid"} view" class="${+list === i ? "on" : ""}" onclick="list=!!${i};save('list',list);home()">${icon(x, 17)}</button>`).join("")}</div></div><div class="filters">${["All tools", ...subjects].map((s, i) => `<button onclick="filter=${i - 1};home()" class="${filter === i - 1 ? "active" : ""}">${icon(["home", "math", "phys", "chem", "bio", "sort", "market"][i], 16)}${s}</button>`).join("")}</div><div class="library ${list ? "list" : ""}"></div>`;
  cards();
}
const searchTerms = {
  graph:
    "calculus differentiation derivative gradient tangent integration integral graph plot",
  spring: "hooke hookes law elastic stiffness extension series parallel",
  shape: "vsepr geometry lone pairs bonding bond angles",
  calc: "logarithms trigonometry factorial powers",
  flight: "suvat projectile trajectory gravity launch velocity",
  unit: "radians degrees trigonometry trig sine cosine tangent",
  moles: "molar mass chemistry solution molarity concentration",
  vector: "resultant magnitude direction components",
  slope: "inclined plane friction normal reaction forces",
  atom: "isotopes relative atomic mass weighted average",
  quad: "quadratic formula discriminant roots parabola vertex",
  collision: "momentum restitution kinetic energy elastic inelastic",
  gas: "ideal gas law pV nRT pressure volume temperature",
  stats: "mean median standard deviation variance histogram",
  inherit: "genetics punnett square dominant recessive alleles",
  sort: "bubble sort algorithm comparisons swaps",
  market: "economics equilibrium price quantity supply demand",
};
function cards() {
  const normalise = (s) =>
    s
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const words = normalise(query).split(/\s+/);
  function matches(id, n, s, d) {
    const haystack = normalise(
      [id, n, subjects[s], s === 0 ? "maths" : "", d, searchTerms[id]].join(
        " ",
      ),
    );
    return words.every((word) => haystack.includes(word));
  }
  $(".library").innerHTML =
    tools
      .filter(
        ([id, n, s, d]) =>
          (location.hash !== "#saved" || saved.includes(id)) &&
          (filter === -1 || filter === s) &&
          matches(id, n, s, d),
      )
      .map(
        ([id, n, s, d, t]) =>
          `<article class="card" style="--tone:${tones[t][0]};--wash:${tones[t][1]}"><a href="#${id}"><div class="art" aria-hidden="true">${art(id)}</div><div class="copy"><small>${subjects[s]}</small><h3>${n}</h3><p>${d}</p></div></a>${bookmark(id)}</article>`,
      )
      .join("") ||
    (query.trim() || filter !== -1
      ? '<div class="empty" role="status"><h3>No matching tools</h3><p>Try a topic like momentum or clear the filters.</p><button class="outline" style="margin:auto" onclick="clearSearch()">Clear filters</button></div>'
      : '<div class="empty"><h3>No tools here yet</h3><p>Use the bookmark button on any tool to keep it in Saved.</p><a href="#home" onclick="clearSearch()">Explore all tools</a></div>');
}
function route() {
  cancelAnimationFrame(frame);
  observer?.disconnect();
  window.onresize = null;
  let [id, topic] = location.hash.slice(1).split("/");
  id = id || "home";
  if (get(id) || id === "practice") query = "";
  header(id);
  scrollTo(0, 0);
  document.title =
    (get(id)?.[1] ||
      { practice: "Practice", saved: "Saved" }[id] ||
      "STEM toolkit") + " · Arclumea";
  if (id === "practice") return practice(get(topic) ? topic : "graph");
  if (!get(id)) return home();
  main.innerHTML = `<div class="row between"><a href="#home">${icon("back")} Toolkit</a><div class="row">${bookmark(id)}<a class="primary" href="#practice/${id}">${icon("book")} Practise</a></div></div><h1 style="margin:18px 0 4px">${get(id)[1]}</h1><p>${get(id)[3]}</p><div class="split"><div class="panel" id="inputs"></div><div class="panel" id="results"></div></div>`;
  if (id === "calc") calculator();
  else if (id === "graph") graph();
  else if (["inherit", "sort", "market"].includes(id)) more(id);
  else lab(id);
}
window.onhashchange = route;
document.addEventListener("keydown", (e) => {
  if (
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.isComposing &&
    e.key === "/" &&
    !["INPUT", "SELECT"].includes(e.target.tagName)
  ) {
    e.preventDefault();
    $(".search input").focus();
  }
});
const metrics = (rows) =>
  '<div class="metrics">' +
  rows
    .map(
      ([n, v]) =>
        `<div><small class="muted">${n}</small><strong>${v}</strong></div>`,
    )
    .join("") +
  "</div>";
const hint = (s) => '<div class="hint">' + s + "</div>";
function calculator() {
  let log = read("history", []),
    deg = read("deg", true);
  $("#inputs").innerHTML =
    `<div class="row between"><h3>Expression</h3><button id="deg" class="on"></button></div><input class="field" aria-label="Expression" id="expr" placeholder="e.g. sin(30) + 2^3"><div class="big value" id="answer" aria-live="polite">0</div><div class="keys">${["sin", "cos", "tan", "π", "AC", "asin", "acos", "atan", "!", "⌫", "ln", "log", "sqrt", "^", "÷", "7", "8", "9", "(", ")", "4", "5", "6", "×", "−", "1", "2", "3", "²", "+", "0", ".", "e", "Ans", "="].map((k) => "<button>" + k + "</button>").join("")}</div><p>log uses base 10. ln uses base e. Press Enter or = to save. Continue with an operator, type a new number or press Escape to clear.</p>`;
  const input = $("#expr");
  function historyView() {
    $("#results").innerHTML =
      '<div class="row between"><h3>Calculation history</h3><button id="clear">Clear</button></div>' +
      (log
        .map(
          ([q, a, d], i) =>
            `<button data-i="${i}" style="text-align:left;display:block;width:100%">${esc(q)} = ${esc(a)} <small class="muted">${d ? "DEG" : "RAD"}</small></button>`,
        )
        .join("") ||
        "<p>Saved calculations appear here. Select one to use it again.</p>") +
      hint(
        "Try <b>sin(30)² + cos(30)²</b>. The answer stays at 1 because the two values are coordinates on the unit circle.",
      ) +
      '<a href="#unit">Explore the unit circle →</a>';
    $("#clear").onclick = () => {
      log = [];
      save("history", log);
      historyView();
    };
    document.querySelectorAll("[data-i]").forEach(
      (b) =>
        (b.onclick = () => {
          [input.value, , deg] = log[b.dataset.i];
          update();
          input.focus();
        }),
    );
  }
  let committed = null;
  function continueWith(key) {
    if (committed === null) return;
    if (
      input.selectionStart === 0 &&
      input.selectionEnd === input.value.length &&
      ["+", "-", "−", "*", "×", "/", "÷", "^", "²", "!"].includes(key)
    ) {
      input.value = committed < 0 ? "(" + committed + ")" : String(committed);
      input.setSelectionRange(input.value.length, input.value.length);
    }
    committed = null;
  }
  function update(commit = false) {
    committed = null;
    $("#deg").textContent = deg ? "DEG" : "RAD";
    let q = input.value.trim();
    try {
      let a = q ? compile(q, deg)() : 0;
      if (!Number.isFinite(a)) throw Error("Outside the real-number range.");
      $("#answer").textContent = fmt(a);
      if (commit === true && q) {
        log.unshift([q, a, deg]);
        log = log.slice(0, 25);
        save("history", log);
        historyView();
        committed = a;
        input.focus();
        input.select();
      }
    } catch (e) {
      $("#answer").textContent = commit === true ? e.message : "…";
    }
  }
  $("#deg").onclick = () => {
    deg = !deg;
    save("deg", deg);
    update();
  };
  input.oninput = update;
  input.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      update(true);
    } else if (e.key === "Escape") {
      input.value = "";
      update();
    } else if (!e.ctrlKey && !e.metaKey && e.key.length === 1)
      continueWith(e.key);
  };
  $(".keys").onclick = (e) => {
    if (e.target.tagName !== "BUTTON") return;
    let k = e.target.textContent;
    continueWith(k);
    let i = input.selectionStart,
      j = input.selectionEnd;
    if (k === "=") return update(true);
    if (k === "AC") input.value = "";
    else
      input.setRangeText(
        k === "⌫"
          ? ""
          : k === "Ans"
            ? "(" + (log[0]?.[1] ?? 0) + ")"
            : k === "ln" || k.length > 2
              ? k + "("
              : k,
        k === "⌫" && i === j ? Math.max(0, i - 1) : i,
        j,
        "end",
      );
    input.focus();
    update();
  };
  historyView();
  update();
}
