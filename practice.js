function question(id) {
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  let a = rand(2, 9),
    b = rand(2, 9),
    c = rand(1, 6),
    u = rand(1, 9),
    v = rand(1, 8),
    x = rand(2, 6),
    angle = rand(1, 5) * 15;
  switch (id) {
    case "inherit": {
      let parents = ["AA", "Aa", "aa"],
        m = rand(0, 2),
        n = rand(0, 2),
        recessive = c % 2;
      return [
        "In a fictional plant, A is completely dominant over a. What percentage of offspring of " +
          parents[m] +
          " × " +
          parents[n] +
          " would show the " +
          (recessive ? "recessive" : "dominant") +
          " trait?",
        recessive ? 25 * m * n : 100 - 25 * m * n,
        "Count the aa cells in a two by two grid.",
        "Each parent passes one allele. P(aa) = " +
          m +
          "/2 × " +
          n +
          "/2. " +
          (recessive
            ? "Multiply by 100."
            : "Subtract this probability from 1 and multiply by 100."),
      ];
    }
    case "sort":
      return [
        "In a full left-to-right bubble sort pass on " +
          (a + b) +
          " items, how many adjacent comparisons are made on the first pass?",
        a + b - 1,
        "The first comparison uses items 1 and 2.",
        "There is one comparison per gap between neighbours. Subtract 1 from " +
          (a + b) +
          ".",
      ];
    case "market":
      return [
        "Demand is Qd = " +
          (a * 10 + b * 5) +
          " − 2P. Supply is Qs = " +
          b * 5 +
          " + 3P. Find the equilibrium price.",
        2 * a,
        "Set quantity demanded equal to quantity supplied.",
        "Subtract " +
          b * 5 +
          " and collect price terms. This gives 5P = " +
          a * 10 +
          ". Divide by 5.",
      ];
    case "graph":
      return [
        `For f(x) = ${a}x² − ${b}x + ${c}, find f(−${x}).`,
        a * x * x + b * x + c,
        "Put brackets around the negative input.",
        `(−${x})² = ${x * x}. The linear term becomes +${b * x}. Add ${a * x * x} + ${b * x} + ${c}.`,
      ];
    case "calc":
      return [
        `Evaluate log₁₀(${10 ** c}) + √${b * b}.`,
        c + b,
        "Write the number in the logarithm as a power of ten.",
        `10^${c} = ${10 ** c}, so the log is ${c}. The square root is ${b}. Add these values.`,
      ];
    case "spring": {
      let k = 50 * a,
        F = 5 * b;
      return [
        `Two identical ${k} N m⁻¹ springs in parallel are connected in series with one more identical spring. Find the total extension in metres under ${F} N.`,
        (1.5 * F) / k,
        "Replace the parallel pair with one spring first.",
        `The pair has stiffness ${2 * k} N m⁻¹. Each series section carries ${F} N. Add the extensions ${F}/${2 * k} + ${F}/${k} m.`,
      ];
    }
    case "shape": {
      let i = rand(0, 5);
      return [
        `What is the approximate smallest bond angle in ${["CO₂", "H₂O", "NH₃", "CH₄", "BF₃", "SF₆"][i]} in degrees? Use the standard A-level model.`,
        [180, 104.5, 107, 109.5, 120, 90][i],
        "Count central bonding regions and lone pairs.",
        [
          "Two regions point in opposite directions.",
          "Two lone pairs compress the tetrahedral angle by about 5°.",
          "One lone pair compresses the tetrahedral angle by about 2.5°.",
          "Four equivalent bonding pairs form a tetrahedron.",
          "Three coplanar regions divide 360° equally.",
          "Six bonds point along the positive and negative coordinate axes. Adjacent bonds are perpendicular.",
        ][i],
      ];
    }
    case "flight":
      return [
        `A ball leaves level ground at ${a * 5} m s⁻¹ and ${angle}° above horizontal. Find its time to return in seconds. Use g = 9.81 m s⁻² and ignore drag.`,
        (10 * a * Math.sin(rad(angle))) / 9.81,
        "Resolve vertically. The descent takes as long as the ascent.",
        `Vertical speed = ${a * 5} sin(${angle}°). Divide by 9.81 for the time to the top, then double.`,
      ];
    case "unit": {
      let t = 30 * rand(0, 11);
      return [
        `Find cos(${t}°).`,
        +clean(Math.cos(rad(t))),
        "Use the horizontal coordinate on the unit circle.",
        `The reference angle is ${Math.min(t % 180, 180 - (t % 180))}°. The point is ${t === 90 || t === 270 ? "on the vertical axis" : t > 90 && t < 270 ? "left of the vertical axis" : "right of the vertical axis"}.`,
      ];
    }
    case "moles":
      return [
        `Dissolve ${a} g of NaOH (40.0 g mol⁻¹) to make ${50 * b} cm³ of solution. Find the concentration in mol dm⁻³.`,
        a / 40 / (0.05 * b),
        "Convert cm³ to dm³ before dividing.",
        `n = ${a}/40 mol. V = ${50 * b}/1000 dm³. Divide n by V.`,
      ];
    case "vector":
      return [
        `A = (${a}, −${b}) and B = (−${u}, ${v}). Find the magnitude of A + B.`,
        Math.hypot(a - u, v - b),
        "Add components before using Pythagoras.",
        `Resultant = (${a - u}, ${v - b}). Take √(${(a - u) ** 2} + ${(v - b) ** 2}).`,
      ];
    case "slope":
      return [
        `A ${a} kg block rests on a ${angle}° incline. Find the normal reaction in N. Use g = 9.81 m s⁻². Only weight and contact forces act.`,
        a * 9.81 * Math.cos(rad(angle)),
        "Resolve perpendicular to the surface.",
        `There is no acceleration into the slope, so R = mg cos θ = ${a} × 9.81 × cos(${angle}°).`,
      ];
    case "atom":
      return [
        `An element has isotopic masses ${a * 5} u and ${a * 5 + 2} u. The lighter isotope accounts for ${b * 10}%. Find the relative atomic mass.`,
        a * 5 + 2 * (1 - b / 10),
        "The fractions must sum to 1.",
        `Multiply each mass by its abundance. Add ${a * 5} × ${b * 10} and ${a * 5 + 2} × ${100 - b * 10}, then divide by 100.`,
      ];
    case "quad":
      return [
        `Find the larger root of x² + ${a}x − ${b * (b + a)} = 0.`,
        b,
        "Find two integers with the right product and sum.",
        `Factorise to (x − ${b})(x + ${b + a}) = 0. The roots are ${b} and −${b + a}.`,
      ];
    case "collision":
      return [
        `A ${a} kg cart moving right at ${u} m s⁻¹ sticks to a ${b} kg cart moving left at ${v} m s⁻¹. Find their final velocity in m s⁻¹, taking right as positive. Ignore external forces.`,
        (a * u - b * v) / (a + b),
        "Give leftward momentum a negative sign.",
        `Total momentum = ${a * u} − ${b * v} kg m s⁻¹. Divide by the combined mass of ${a + b} kg.`,
      ];
    case "gas":
      return [
        `Find the pressure in kPa of ${a} mol of ideal gas at ${250 + 10 * c} K in ${b * 5} dm³. Use R = 8.314 J mol⁻¹ K⁻¹.`,
        (a * 8.314 * (250 + 10 * c)) / (b * 5),
        "Rearrange pV = nRT.",
        `p = ${a} × 8.314 × ${250 + 10 * c} ÷ ${b * 5}. One kPa dm³ equals one joule.`,
      ];
    case "stats":
      return [
        `Find the median of ${[a, b, c, u, v, x].join(", ")}.`,
        stats([a, b, c, u, v, x]).median,
        "Order the values and average the middle pair.",
        `Sorted values are ${[a, b, c, u, v, x].sort((a, b) => a - b).join(", ")}. Average positions 3 and 4.`,
      ];
  }
}
function practice(id, prev = "") {
  let q = question(id);
  for (let i = 0; i < 20 && q[0] === prev; i++) q = question(id);
  let [prompt, answer, tip, solution] = q,
    done = false,
    attempted = false;
  main.innerHTML = `<div class="qform"><div class="row between"><h1>Practice</h1><button class="outline" id="sheet">${icon("print")} Worksheet</button></div><details><summary>Worksheet options</summary><div class="panel"><label class="control">Questions<select class="field" id="count"><option>3</option><option selected>6</option></select></label><label class="control">Writing space<select class="field" id="spacing"><option value="3">Three questions per page</option><option value="1">One question per page</option></select></label><label class="row"><input type="checkbox" id="answers" checked> Include worked answers at the end</label><p>Choose Worksheet above to print or save a PDF. Your current question appears first.</p></div></details><div class="panel"><label class="control">Topic<select id="topic">${tools.map(([k, n, s]) => `<option value="${k}" ${id === k ? "selected" : ""}>${subjects[s]} · ${n}</option>`).join("")}</select></label><div class="row between"><small class="muted" id="score"></small><a target="_blank" rel="noopener" href="#${id}">Open tool ↗</a></div><div class="q">${prompt}</div><p>Enter a number or expression in degrees, without units. Use at least 3 significant figures where needed.</p><form class="row"><input class="field" id="response" placeholder="Your answer" aria-label="Your answer" required autocomplete="off"><button class="primary" id="check">Check answer</button></form><div aria-live="polite" id="feedback"></div><div class="row between" style="margin-top:18px"><button id="tip">Hint</button><button id="show">Worked solution</button><button id="next" class="on">Next ${icon("arrow")}</button></div></div><details><summary>My progress</summary><p>First answers per topic, saved in this browser when storage is available. Revealing a solution before answering counts as a missed attempt.</p><div id="progress"></div><button id="wipe">Reset progress</button></details></div>`;
  function refresh() {
    let [hits, total] = score[id] || [0, 0];
    $("#score").textContent = hits + " / " + total + " correct first time";
    $("#progress").innerHTML = tools
      .map(
        ([key, n]) =>
          `<div class="row between"><a href="#practice/${key}">${n}</a><span>${(score[key] || [0, 0]).join(" / ")}</span></div>`,
      )
      .join("");
  }
  refresh();
  function record(ok) {
    if (attempted) return;
    attempted = true;
    let [hits, total] = score[id] || [0, 0];
    score[id] = [hits + Number(ok), total + 1];
    save("score", score);
    refresh();
  }
  function reveal(ok) {
    record(ok);
    done = true;
    $("#check").disabled = true;
    $("#response").disabled = true;
    $("#tip").disabled = true;
    $("#feedback").innerHTML = hint(
      "<b>" +
        (ok ? "Correct! " : "") +
        "Answer ≈ " +
        fmt(answer) +
        "</b><br>" +
        solution,
    );
  }
  $("#topic").onchange = (e) => (location.hash = "practice/" + e.target.value);
  $("#next").onclick = () => practice(id, prompt);
  $("#wipe").onclick = () => {
    if (confirm("Clear all practice scores?")) {
      score = {};
      save("score", score);
      refresh();
    }
  };
  $("#tip").onclick = () => ($("#feedback").innerHTML = hint(tip));
  $("#show").onclick = () => {
    if (!done) reveal(false);
  };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (done) return;
    try {
      let v = compile($("#response").value, true)();
      if (!Number.isFinite(v)) throw Error();
      let tolerance =
        answer === 0
          ? 1e-10
          : 0.50001 * 10 ** (Math.floor(Math.log10(Math.abs(answer))) - 2);
      if (Math.abs(v - answer) <= tolerance) reveal(true);
      else {
        record(false);
        $("#feedback").innerHTML = hint("<b>Try again.</b> " + tip);
      }
    } catch {
      $("#feedback").textContent =
        "Enter a valid number or expression, e.g. 3/4.";
    }
  };
  $("#sheet").onclick = () => {
    const limit = Number($("#count").value),
      perPage = Number($("#spacing").value),
      answers = $("#answers").checked;
    let qs = [q];
    for (let i = 0; i < 200 && qs.length < limit; i++) {
      let next = question(id);
      if (!qs.some((a) => a[0] === next[0])) qs.push(next);
    }
    let title = "Arclumea · " + get(id)[1];
    $("aside").innerHTML =
      Array.from(
        { length: Math.ceil(qs.length / perPage) },
        (_, i) => i * perPage,
      )
        .map(
          (j) =>
            '<div class="sheet" style="break-after:' +
            (answers || j + perPage < qs.length ? "page" : "auto") +
            '"><h2>' +
            title +
            "</h2><p>Give numerical answers to at least 3 significant figures where appropriate.</p>" +
            qs
              .slice(j, j + perPage)
              .map(
                ([p], i) =>
                  "<section><b>" + (j + i + 1) + ".</b> " + p + "</section>",
              )
              .join("") +
            "</div>",
        )
        .join("") +
      (answers
        ? "<h2>Worked answers</h2>" +
          qs
            .map(
              ([, a, , s], i) =>
                '<p style="margin:20px 0"><b>' +
                (i + 1) +
                ". " +
                fmt(a) +
                "</b> · " +
                s +
                "</p>",
            )
            .join("")
        : "");
    document.body.classList.add("printing");
    window.print();
  };
}
window.onafterprint = () => document.body.classList.remove("printing");
