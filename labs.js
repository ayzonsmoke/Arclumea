const controls = {
  flight: [
    ["Speed / m s⁻¹", 1, 70, 25],
    ["Angle / °", 1, 89, 45],
    ["Gravity / m s⁻²", 1, 25, 9.81, 0.01],
  ],
  spring: [
    ["Arrangement", ["Series", "Parallel", "Mixed • k₁ then two k₂"]],
    ["k₁ / N m⁻¹", 10, 500, 200, 5],
    ["k₂ / N m⁻¹", 10, 500, 200, 5],
    ["Load / N", 0, 50, 20],
  ],
  shape: [
    [
      "Molecule",
      [
        "CO₂ · carbon dioxide",
        "H₂O · water",
        "NH₃ · ammonia",
        "CH₄ · methane",
        "BF₃ · boron trifluoride",
        "SF₆ · sulfur hexafluoride",
      ],
    ],
    ["Rotate / °", 0, 360, 25],
    ["Tilt / °", -90, 90, 15],
  ],
  unit: [["Angle / °", -360, 720, 45]],
  vector: ["A horizontal", "A vertical", "B horizontal", "B vertical"].map(
    (q, i) => [q, -10, 10, [3, 5, 4, -2][i]],
  ),
  slope: [
    ["Mass / kg", 1, 100, 10],
    ["Slope / °", 0, 90, 30],
    ["Friction coefficient", 0, 1, 0.3, 0.01],
  ],
  atom: [
    ["Isotope 1 mass / u", 1, 250, 35, 0.01],
    ["Isotope 2 mass / u", 1, 250, 37, 0.01],
    ["Isotope 1 abundance / %", 0, 100, 75, 0.1],
  ],
  quad: [
    ["a", -10, 10, 1, 0.5],
    ["b", -10, 10, -2, 0.5],
    ["c", -10, 10, -3, 0.5],
  ],
  collision: [
    ["Mass A / kg", 1, 20, 2],
    ["Mass B / kg", 1, 20, 3],
    ["A velocity / m s⁻¹", 1, 15, 6],
    ["B velocity / m s⁻¹", -15, 0, -2],
    ["Restitution", 0, 1, 0.8, 0.01],
  ],
  moles: [
    ["Mass / g", "10"],
    ["Molar mass / g mol⁻¹", "40"],
    ["Solution volume / cm³", "250"],
  ],
  gas: [
    ["Amount / mol", 0.1, 5, 1, 0.1],
    ["Temperature / K", 100, 900, 300],
    ["Volume / dm³", 1, 100, 25],
  ],
  stats: [["Data • commas or spaces", "1, 3, 4, 4, 5, 7, 8, 12"]],
};
const rad = (a) => (a * Math.PI) / 180;
const clean = (n) => fmt(Math.abs(n) < 1e-12 ? 0 : n);
const arrow = (x, y, X, Y, c = "currentColor") => {
  let a = Math.atan2(Y - y, X - x);
  return Math.hypot(X - x, Y - y) < 0.01
    ? dot(x, y, 3, c)
    : line("M" + x + " " + y + "L" + X + " " + Y, c, 3) +
        line(
          "M" +
            (X - 9 * Math.cos(a + 0.55)) +
            " " +
            (Y - 9 * Math.sin(a + 0.55)) +
            "L" +
            X +
            " " +
            Y +
            "L" +
            (X - 9 * Math.cos(a - 0.55)) +
            " " +
            (Y - 9 * Math.sin(a - 0.55)),
          c,
          3,
        );
};
function lab(id) {
  const cfg = controls[id],
    input = $("#inputs"),
    res = $("#results");
  input.innerHTML =
    '<div class="row between"><h3>Parameters</h3><button id="reset">Reset</button></div>' +
    cfg
      .map(
        ([title, l, h, v, s], i) =>
          `<label class="control"><span class="row between">${title}<output></output></span>${Array.isArray(l) ? '<select class="field">' + l.map((x, j) => '<option value="' + j + '">' + x + "</option>").join("") + "</select>" : typeof l === "string" ? '<input class="field" value="' + l + '">' : `<input type="range" min="${l}" max="${h}" value="${v}" step="${s || 1}">`}</label>`,
      )
      .join("") +
    '<button class="primary" id="run">Launch projectile ' +
    icon("arrow") +
    "</button>";
  if (id !== "flight") $("#run").remove();
  function render() {
    cancelAnimationFrame(frame);
    const invalid = input.querySelector(".exact:invalid");
    const launch = input.querySelector("#run");
    if (launch) launch.disabled = !!invalid;
    if (invalid) {
      const name = invalid
        .getAttribute("aria-label")
        .replace(" exact value", "");
      res.innerHTML =
        '<p role="alert">' +
        esc(name) +
        " requires a value from " +
        invalid.min +
        " to " +
        invalid.max +
        " in steps of " +
        invalid.step +
        ".</p>";
      return;
    }
    let [a, b, c, d, e] = [
      ...input.querySelectorAll("input:not(.exact),select"),
    ].map((el) => {
      if (el.type === "range")
        el.parentNode.querySelector("output").textContent = el.value;
      return id === "stats"
        ? el.value
        : el.value.trim()
          ? Number(el.value)
          : NaN;
    });
    let body = "",
      rows = [],
      note = "",
      green = "#10aa99",
      orange = "#ef8743";
    try {
      switch (id) {
        case "flight": {
          let { h, r, time, at } = flight(a, b, c),
            s = Math.min(340 / r, 175 / h),
            x = 200 - (r * s) / 2;
          body =
            line("M10 205H390", "#8493aa") +
            line(
              `M${x} 205Q200 ${205 - 2 * h * s} ${400 - x} 205`,
              green,
              2.5,
              'stroke-dasharray="5 5"',
            ) +
            dot(x, 205, 7, orange, 'id="ball"') +
            label(200, 228, fmt(r) + " m") +
            label(200, 192 - h * s, fmt(h) + " m");
          rows = [
            ["Range / m", fmt(r)],
            ["Peak / m", fmt(h)],
            ["Flight / s", fmt(time)],
          ];
          note =
            "Resolve the launch speed into uₓ = v cos θ and uᵧ = v sin θ. At the top, vertical velocity is zero. Flight time = 2uᵧ/g and range = uₓ × time. Air resistance is ignored and both ends are level. Try complementary angles.";
          $("#run").onclick = () => {
            cancelAnimationFrame(frame);
            let start = performance.now();
            function tick(t) {
              let p = Math.min(1, Math.max(0, (t - start) / 3000)),
                [dx, dy] = at(time * p);
              $("#ball").setAttribute("cx", x + dx * s);
              $("#ball").setAttribute("cy", 205 - dy * s);
              $("#clock").textContent =
                "Simulation time " + (p * time).toFixed(2) + " s";
              if (p < 1) frame = requestAnimationFrame(tick);
            }
            frame = requestAnimationFrame(tick);
          };
          break;
        }
        case "spring": {
          let k = springs(b, c, a),
            ext = d / k,
            h = 54 + 11 * Math.log1p(ext * 6),
            y = 18 + h * (a === 1 ? 1 : 2);
          const pair = (y) => coil(149, y, h) + coil(228, y, h);
          body =
            line("M120 18H280", "currentColor", 5) +
            (a === 1
              ? pair(18)
              : coil(188, 18, h) +
                line("M150 " + (18 + h) + "h100") +
                (a === 2 ? pair(18 + h) : coil(188, 18 + h, h))) +
            line("M146 " + y + "H254", "currentColor", 4) +
            label(200, y + 19, d + " N") +
            label(102, 44, "k₁") +
            label(a === 1 ? 290 : 104, a === 1 ? 44 : h + 48, "k₂");
          rows = [
            ["Effective k / N m⁻¹", fmt(k)],
            ["Extension / m", fmt(ext)],
            ["Energy / J", fmt(0.5 * d * ext)],
          ];
          note =
            [
              "Series springs carry the same force. Add the extensions, so 1/k = 1/k₁ + 1/k₂.",
              "Parallel springs extend equally. Add their forces, so k = k₁ + k₂.",
              "Combine the two parallel k₂ springs first. Then 1/k = 1/k₁ + 1/(2k₂).",
            ][a] +
            " Treat the system as one ideal spring. Extension = F/k and stored energy = ½F × extension. Diagram is schematic.";
          break;
        }
        case "unit": {
          let x = Math.cos(rad(a)),
            y = Math.sin(rad(a)),
            X = 200 + 93 * x,
            Y = 120 - 93 * y;
          body =
            dot(
              200,
              120,
              93,
              "none",
              'stroke="currentColor" stroke-width="2"',
            ) +
            line("M78 120H322M200 7V233", "#8994aa") +
            line("M200 120H" + X, green, 4) +
            line("M" + X + " 120V" + Y, orange, 4) +
            line("M200 120L" + X + " " + Y) +
            dot(X, Y, 5) +
            label(328, 126, "1") +
            label(187, 20, "1");
          rows = [
            ["Radians", clean(rad(a))],
            ["cos θ", clean(x)],
            ["sin θ", clean(y)],
            ["tan θ", Math.abs(x) < 1e-12 ? "undefined" : clean(y / x)],
          ];
          note =
            "The radius is 1. The horizontal coordinate is cos θ and the vertical coordinate is sin θ. Divide sin θ by cos θ for tan θ. When cos θ = 0 this division is undefined.";
          break;
        }
        case "vector": {
          let x = a + c,
            y = b + d,
            l = Math.hypot(x, y),
            s = Math.min(
              150 / Math.max(1, Math.abs(a), Math.abs(x)),
              92 / Math.max(1, Math.abs(b), Math.abs(y)),
            );
          body =
            line("M15 120H385M200 8V232", "#8793aa") +
            arrow(200, 120, 200 + a * s, 120 - b * s, green) +
            arrow(200 + a * s, 120 - b * s, 200 + x * s, 120 - y * s, orange) +
            arrow(200, 120, 200 + x * s, 120 - y * s) +
            label(200, 235, "A (teal) + B (orange)");
          rows = [
            ["A + B", "(" + x + ", " + y + ")"],
            ["Magnitude", fmt(l)],
            [
              "Direction",
              l
                ? fmt(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360) + "°"
                : "undefined",
            ],
          ];
          note =
            "Move the tail of B to the head of A. Add horizontal and vertical components separately. Magnitude = √(x² + y²). Direction is anticlockwise from the positive horizontal axis.";
          break;
        }
        case "slope": {
          let w = a * 9.81,
            f = w * Math.sin(rad(b)),
            R = b === 90 ? 0 : w * Math.cos(rad(b)),
            fr = Math.min(f, c * R);
          body =
            '<g transform="rotate(' +
            -b +
            ' 200 130)">' +
            line("M98 130H302", "currentColor", 4) +
            '<rect x="174" y="88" width="52" height="42" rx="4" fill="#8392ad"/>' +
            arrow(200, 109, 200 - (90 * f) / w, 109, orange) +
            arrow(200, 109, 200 + (90 * fr) / w, 109, green) +
            arrow(200, 109, 200, 109 + (90 * R) / w) +
            "</g>";
          rows = [
            ["Down slope / N", fmt(f)],
            ["Normal / N", fmt(R)],
            ["Friction / N", fmt(fr)],
            ["Acceleration / m s⁻²", clean((f - fr) / a)],
          ];
          note =
            "Released from rest. Orange shows mg sin θ. Purple shows the perpendicular weight component mg cos θ, balanced by the normal force. Teal friction matches the downhill force up to μR. This model uses the same coefficient for static and sliding friction.";
          break;
        }
        case "collision": {
          let [u, v] = collide(a, b, c, d, e),
            E = (x, y) => (a * x * x + b * y * y) / 2;
          body = [
            [c, d],
            [u, v],
          ]
            .map(([x, y], i) => {
              let Y = i * 108 + 67;
              return (
                label(200, Y - 40, i ? "After" : "Before") +
                dot(114, Y, 22, green) +
                dot(286, Y, 22, orange) +
                label(114, Y + 5, "A", 14, "white") +
                label(286, Y + 5, "B", 14, "white") +
                arrow(114, Y + 28, 114 + 3 * x, Y + 28, green) +
                arrow(286, Y + 28, 286 + 3 * y, Y + 28, orange)
              );
            })
            .join("");
          rows = [
            ["Final A / m s⁻¹", fmt(u)],
            ["Final B / m s⁻¹", fmt(v)],
            ["Momentum / kg m s⁻¹", fmt(a * c + b * d)],
            ["KE lost / J", clean(E(c, d) - E(u, v))],
          ];
          note =
            "Right is positive. With no external impulse, total momentum stays constant. Relative separation speed = restitution × approach speed. At 1 kinetic energy is conserved. At 0 the objects leave with a common velocity.";
          break;
        }
        case "quad": {
          let { d, h, k, roots } = quadratic(a, b, c);
          let scale = Math.min(
            150 / (Math.abs(h) + Math.sqrt(Math.abs(k / a)) + 2),
            84 / (Math.abs(k) + 1),
          );
          body =
            '<defs><clipPath id="plot"><rect width="400" height="240"/></clipPath></defs>' +
            line("M0 120H400M200 0V240", "#8593aa") +
            line(
              "M" +
                seq(401, (i) => {
                  let x = (i - 200) / scale;
                  return (
                    i + " " + (120 - (a * x * x + b * x + c) * scale) + " "
                  );
                }),
              "currentColor",
              2.5,
              'clip-path="url(#plot)"',
            ) +
            roots.map((x) => dot(200 + x * scale, 120, 4, green)).join("") +
            dot(200 + h * scale, 120 - k * scale, 4, orange);
          rows = [
            ["Discriminant", fmt(d)],
            ["Real roots", roots.map(fmt).join(", ") || "None"],
            ["Vertex", "(" + fmt(h) + ", " + fmt(k) + ")"],
          ];
          note =
            "For ax² + bx + c, calculate b² − 4ac = " +
            fmt(d) +
            ". " +
            (d < 0
              ? "Negative means no real roots."
              : d === 0
                ? "Zero means a repeated root."
                : "Positive means two real roots.") +
            " Use x = (−b ± √D)/(2a). The vertex lies on x = −b/(2a).";
          break;
        }
        case "stats": {
          let x = a
            .trim()
            .split(/[\s,]+/)
            .map(Number);
          if (
            !a.trim() ||
            /(^\s*,)|(,\s*,)|(,\s*$)/.test(a) ||
            x.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e100) ||
            x.length > 1000
          )
            throw Error("Enter 1–1000 finite values up to 10¹⁰⁰ in magnitude.");
          let { mean, median, sd } = stats(x),
            lo = Math.min(...x),
            hi = Math.max(...x),
            n = hi === lo ? 1 : Math.min(20, Math.ceil(Math.sqrt(x.length))),
            bins = Array(n).fill(0);
          x.forEach(
            (v) =>
              bins[
                Math.min(n - 1, Math.floor(((v - lo) / (hi - lo || 1)) * n))
              ]++,
          );
          body =
            seq(n, (i) => {
              let h = (155 * bins[i]) / Math.max(...bins);
              return (
                `<rect x="${40 + (320 * i) / n}" y="${193 - h}" width="${320 / n - 2}" height="${h}" fill="currentColor"/>` +
                label(40 + (320 * (i + 0.5)) / n, 184 - h, bins[i], 10)
              );
            }) +
            label(55, 216, fmt(lo)) +
            label(345, 216, fmt(hi));
          rows = [
            ["Count", x.length],
            ["Mean", fmt(mean)],
            ["Median", fmt(median)],
            ["Population σ", fmt(sd)],
            [
              "Sample s",
              x.length > 1
                ? fmt(sd * Math.sqrt(x.length / (x.length - 1)))
                : "undefined",
            ],
            ["Range", fmt(hi - lo)],
          ];
          note =
            "Bars show frequencies in equal-width intervals. The mean is the total divided by n. For variance, sum squared deviations from the mean and divide by n (population) or n − 1 (sample). Take the square root for standard deviation.";
          break;
        }
        case "moles": {
          if (
            ![a, b, c].every(
              (v) => Number.isFinite(v) && v > 0 && v <= 1e12 && v >= 1e-12,
            )
          )
            throw Error("Use positive values from 10⁻¹² to 10¹².");
          rows = [
            ["Amount / mol", fmt(a / b)],
            ["Volume / dm³", fmt(c / 1000)],
            ["Concentration / mol dm⁻³", fmt(((a / b) * 1000) / c)],
          ];
          note =
            "First n = m/M = " +
            a +
            " ÷ " +
            b +
            " mol. Divide the volume in cm³ by 1000 to convert to dm³. Then c = n/V. Use the final solution volume.";
          body =
            label(200, 98, "n = m / M", 32) +
            label(200, 160, "c = n / V", 32, green);
          break;
        }
        case "gas": {
          let p = (a * 8.314462618 * b) / c;
          rows = [
            ["Pressure / kPa", fmt(p)],
            ["Volume / m³", fmt(c / 1000)],
            ["Temperature / °C", fmt(b - 273.15)],
          ];
          body =
            line("M60 20V210H340V20") +
            line("M60 " + (200 - c * 1.7) + "h280", "currentColor", 7) +
            seq(Math.round(a * 20), (i) =>
              dot(
                69 + ((i * 109) % 260),
                206 - (((i * 43) % 100) / 100) * c * 1.7,
                2.8,
                b > 500 ? orange : green,
              ),
            );
          note =
            "pV = nRT for an ideal gas. Use kelvin and R ≈ 8.314 J mol⁻¹ K⁻¹. With volume in dm³ the pressure comes out in kPa. Double the volume at fixed temperature and amount to halve the pressure.";
          break;
        }
        case "atom": {
          body = seq(100, (i) =>
            dot(
              110 + (i % 10) * 20,
              25 + Math.floor(i / 10) * 20,
              7,
              i < Math.round(c) ? green : orange,
            ),
          );
          rows = [
            ["Isotope 2 / %", fmt(100 - c)],
            ["Relative atomic mass", fmt((a * c + b * (100 - c)) / 100)],
          ];
          note =
            "Weight each isotopic mass by its fraction. (" +
            a +
            " × " +
            c +
            " + " +
            b +
            " × " +
            fmt(100 - c) +
            ") ÷ 100. The dots show percentages rounded to whole atoms. Relative atomic mass has no units.";
          break;
        }
        case "shape": {
          const tetra = [1, -1].flatMap((x) =>
            [1, -1].map((y) => [
              x / Math.sqrt(3),
              y / Math.sqrt(3),
              (x * y) / Math.sqrt(3),
            ]),
          );
          let n = [2, 2, 3, 4, 3, 6][a],
            angle = [180, 104.5, 107, 109.47122, 120, 90][a],
            t = rad(angle / 2),
            z = Math.sqrt(Math.max(0, (Math.cos(rad(angle)) + 0.5) / 1.5));
          const ring = (h) =>
            Array.from({ length: 3 }, (_, i) => [
              Math.cos((2 * Math.PI * i) / 3) * Math.sqrt(1 - h * h),
              h,
              Math.sin((2 * Math.PI * i) / 3) * Math.sqrt(1 - h * h),
            ]);
          const axes = [
            [1, 0, 0],
            [-1, 0, 0],
            [0, 1, 0],
            [0, -1, 0],
            [0, 0, 1],
            [0, 0, -1],
          ];
          let points = [
            axes.slice(0, 2),
            [
              [-Math.sin(t), Math.cos(t), 0],
              [Math.sin(t), Math.cos(t), 0],
              [0, -0.6, 0.8],
              [0, -0.6, -0.8],
            ],
            [...ring(z), [0, -1, 0]],
            tetra,
            ring(0).map(([x, y, z]) => [x, z, y]),
            axes,
          ][a];
          let rotate = ([x, y, z], i) => {
            let u = x * Math.cos(rad(b)) + z * Math.sin(rad(b)),
              v = z * Math.cos(rad(b)) - x * Math.sin(rad(b));
            return [
              200 + 92 * u,
              120 + 92 * (y * Math.cos(rad(c)) - v * Math.sin(rad(c))),
              v * Math.cos(rad(c)) + y * Math.sin(rad(c)),
              i,
            ];
          };
          let sphere = (x, y, r, col, s) =>
            dot(x, y, r, col) +
            dot(x - r * 0.28, y - r * 0.45, r * 0.31, "#ffffff40") +
            label(x, y + 5, s, 14, "white");
          let nodes = points.map(rotate);
          nodes.push([200, 120, 0, -1]);
          body = nodes
            .sort((p, q) => p[2] - q[2])
            .map(([x, y, z, i]) => {
              if (i === -1)
                return sphere(
                  x,
                  y,
                  25,
                  [
                    "#354258",
                    "#df493c",
                    "#3459bb",
                    "#354258",
                    "#b45d59",
                    "#ba8018",
                  ][a],
                  "CONCBS"[a],
                );
              if (i >= n) return dot(x - 5, y, 4) + dot(x + 5, y, 4);
              let col = [
                "#df493c",
                "#6f879f",
                "#6f879f",
                "#6f879f",
                "#149376",
                "#149376",
              ][a];
              let alpha = Math.atan2(y - 120, x - 200),
                len = Math.hypot(x - 200, y - 120);
              return (
                (len > 25
                  ? line(
                      "M" +
                        (200 + 25 * Math.cos(alpha)) +
                        " " +
                        (120 + 25 * Math.sin(alpha)) +
                        "L" +
                        x +
                        " " +
                        y,
                      "#9aa6b8",
                      6,
                    )
                  : "") + sphere(x, y, 16 + z * 3, col, "OHHHFF"[a])
              );
            })
            .join("");
          rows = [
            [
              "Shape",
              [
                "Linear",
                "Bent",
                "Trigonal pyramidal",
                "Tetrahedral",
                "Trigonal planar",
                "Octahedral",
              ][a],
            ],
            ["Angle", a === 5 ? "90° / 180°" : fmt(+angle.toFixed(1)) + "°"],
            ["Bond regions", n],
            ["Lone pairs", points.length - n],
          ];
          note =
            "Count electron regions around the central atom. A double bond counts as one region. Lone pairs (paired dots) repel bonding pairs more strongly, reducing the bond angle in water and ammonia compared with methane. Rotate to see depth. Projection angles differ from the 3D angles.";
          break;
        }
      }
      res.innerHTML =
        '<div class="lab">' +
        svg(body) +
        "</div>" +
        (id === "flight" ? '<div id="clock">Ready to launch</div>' : "") +
        metrics(rows) +
        hint(note);
    } catch (err) {
      res.innerHTML = '<p role="alert">' + esc(err.message) + "</p>";
    }
  }
  input.querySelectorAll("input[type=range]").forEach((range) => {
    let i = [...input.querySelectorAll(".control")].indexOf(range.parentNode);
    const out = range.parentNode.querySelector("output");
    const exact = document.createElement("input");
    exact.type = "number";
    exact.required = true;
    exact.className = "exact";
    exact.setAttribute("aria-label", cfg[i][0] + " exact value");
    for (let prop of ["min", "max", "step", "value"]) exact[prop] = range[prop];
    out.hidden = true;
    range.setAttribute("aria-label", cfg[i][0]);
    range.parentNode.firstElementChild.append(exact);
    range.oninput = () => (exact.value = range.value);
    exact.oninput = () => {
      if (exact.value && exact.validity.valid) range.value = exact.value;
    };
    exact.onkeydown = (e) => {
      if (e.key === "Escape") {
        exact.value = range.value;
        render();
      }
    };
  });
  input.oninput = render;
  $("#reset").onclick = () => lab(id);
  render();
}
