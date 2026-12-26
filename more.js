function more(id) {
  const input = $("#inputs"),
    res = $("#results");
  if (id === "inherit") {
    let options = ["AA", "Aa", "aa"];
    input.innerHTML =
      "<h3>Parents</h3>" +
      seq(
        2,
        (i) =>
          '<label class="control">Parent ' +
          (i + 1) +
          '<select class="field">' +
          options
            .map(
              (g) =>
                "<option " +
                (g === "Aa" ? "selected" : "") +
                ">" +
                g +
                "</option>",
            )
            .join("") +
          "</select></label>",
      ) +
      "<p>In this fictional plant, A gives purple petals and is completely dominant over a, which gives white petals in aa.</p>";
    input.onchange = () => {
      let [a, b] = [...input.querySelectorAll("select")].map((e) => e.value),
        counts = [0, 0, 0];
      res.innerHTML =
        "<h3>Punnett square</h3><table><tr><th>×</th>" +
        seq(2, (i) => "<th>" + a[i] + "</th>") +
        "</tr>" +
        seq(
          2,
          (i) =>
            "<tr><th>" +
            b[i] +
            "</th>" +
            seq(2, (j) => {
              let gene = [a[j], b[i]].sort().join("");
              counts[options.indexOf(gene)]++;
              return (
                '<td style="font-size:24px;padding:22px;background:' +
                (gene === "aa" ? "var(--bg)" : "var(--soft)") +
                '">' +
                gene +
                "</td>"
              );
            }) +
            "</tr>",
        ) +
        "</table>" +
        metrics(options.map((g, i) => [g, counts[i] * 25 + "%"])) +
        hint(
          "Purple petals " +
            (100 - counts[2] * 25) +
            "% · White petals " +
            counts[2] * 25 +
            "%. Each cell has probability ¼. These are probabilities for each offspring, not a guaranteed split in four plants.",
        );
    };
    input.onchange();
  } else if (id === "sort") {
    input.innerHTML =
      '<h3>Bubble sort</h3><label>2–12 positive integers<input class="field" value="7, 3, 9, 2, 6, 4"></label><div class="row" style="margin-top:16px"><button id="prev">Back</button><button class="primary" id="step">Next comparison</button><button id="shuffle">Shuffle</button><button id="restart">Restart</button></div>';
    let field = input.querySelector("input"),
      states = [],
      k = 0;
    function draw() {
      let s = states[k];
      $("#prev").disabled = !k;
      $("#step").disabled = k >= states.length - 1;
      if (!s) {
        res.textContent = "Enter 2–12 integers from 1 to 999.";
        return;
      }
      let [a, j, count, swaps, pass] = s;
      res.innerHTML =
        svg(
          seq(a.length, (i) => {
            let x = 10 + (380 * i) / a.length,
              w = 380 / a.length - 4,
              h = (156 * a[i]) / Math.max(...a);
            return (
              `<rect x="${x}" y="${200 - h}" width="${w}" height="${h}" fill="${i === j || i === j + 1 ? "#ec8847" : "#7564db"}" rx="4"/>` +
              label(x + w / 2, 189 - h, a[i])
            );
          }),
        ) +
        metrics([
          ["Pass", pass],
          ["Comparisons", count],
          ["Swaps", swaps],
        ]) +
        hint(
          j < 0
            ? "Sorted. With a shorter unsorted section on each pass, this version always performs n(n − 1)/2 comparisons."
            : a[j] +
                " and " +
                a[j + 1] +
                (a[j] > a[j + 1]
                  ? " are out of order. Swap them."
                  : " are in order. Keep them in place.") +
                " Each pass moves the largest remaining value to the end of the unsorted section.",
        );
    }
    function init() {
      let a = field.value
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      k = 0;
      states = [];
      if (
        a.length < 2 ||
        a.length > 12 ||
        a.some((x) => !Number.isInteger(x) || x < 1 || x > 999)
      )
        return draw();
      let swaps = 0;
      for (let i = a.length - 1; i > 0; i--)
        for (let j = 0; j < i; j++) {
          states.push([a.slice(), j, states.length, swaps, a.length - i]);
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            swaps++;
          }
        }
      states.push([a, -2, states.length, swaps, a.length - 1]);
      draw();
    }
    field.oninput = init;
    $("#restart").onclick = init;
    $("#prev").onclick = () => {
      k--;
      draw();
    };
    $("#step").onclick = () => {
      k++;
      draw();
    };
    $("#shuffle").onclick = () => {
      let a = states[0]?.[0].slice() || [1, 2, 3, 4, 5];
      for (let i = a.length - 1; i; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      field.value = a.join(", ");
      init();
    };
    init();
  } else {
    input.innerHTML =
      "<h3>Market conditions</h3>" +
      [
        "Demand intercept",
        "Supply intercept",
        "Demand slope magnitude",
        "Supply slope",
      ]
        .map(
          (n, i) =>
            '<label class="control">' +
            n +
            ' <output></output><input type="range" min="' +
            [50, 0, 1, 1][i] +
            '" max="' +
            [120, 45, 6, 6][i] +
            '" value="' +
            [90, 10, 2, 2][i] +
            '"></label>',
        )
        .join("");
    input.oninput = () => {
      let [a, b, c, d] = [...input.querySelectorAll("input")].map((el) => {
        el.previousElementSibling.textContent = el.value;
        return +el.value;
      });
      let p = (a - b) / (c + d),
        q = b + d * p,
        X = (x) => 46 + (310 * x) / a,
        Y = (y) => 202 - (170 * y * c) / a;
      let top = Math.min(a / c, (a - b) / d);
      res.innerHTML =
        svg(
          line("M46 22V202H370M" + X(q) + " 202V" + Y(p) + "H46", "#8995ac") +
            line("M46 32L356 202", "#0aa493", 3) +
            line(
              "M" + X(b) + " 202L" + X(b + d * top) + " " + Y(top),
              "#8467e4",
              3,
            ) +
            dot(X(q), Y(p), 5, "#f99837") +
            label(45, 15, "Price") +
            label(342, 226, "Quantity") +
            label(20, Y(p), +p.toFixed(1), 11) +
            label(X(q), 216, +q.toFixed(1), 11),
        ) +
        metrics([
          ["Price", fmt(p)],
          ["Quantity", fmt(q)],
        ]) +
        hint(
          "Demand (teal) Q = " +
            a +
            " − " +
            c +
            "P. Supply (purple) Q = " +
            b +
            " + " +
            d +
            "P. At equilibrium both quantities match, so P = (" +
            a +
            " − " +
            b +
            ") / (" +
            c +
            " + " +
            d +
            "). Axes rescale to show the demand intercepts.",
        );
    };
    input.oninput();
  }
}
