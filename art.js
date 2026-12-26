const paths = {
  bio: "M6 2C6 13 18 11 18 22M18 2C18 13 6 11 6 22M7 5h10M7 19h10",
  sort: "M4 18v-4m5 4V9m5 9V6m5 12V3",
  market: "M3 4v17h18M6 15l6-7 4 3 5-8",
  home: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  book: "M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14",
  save: "M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  list: "M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12",
  math: "M3 13h3l3 7 5-16h8m-7 8 6 7m0-7-6 7",
  chem: "M9 3h6m-5 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8",
  phys: "M20 4C24 8 8 24 4 20S16 0 20 4ZM4 4C8 0 24 16 20 20S0 8 4 4ZM12 11v2",
  back: "M20 12H4m6-6-6 6 6 6",
  spark: "M10 3Q10 12 2 13Q10 13 10 22Q11 13 18 13Q10 12 10 3ZM19 2v6m-3-3h6",
  close: "M5 5l14 14m0-14L5 19",
  check: "M4 12l5 5L20 6",
  print: "M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z",
};
const icon = (id, w = 19) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const line = (d, c = "currentColor", w = 2, more = "") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const dot = (x, y, r, c = "currentColor", extra = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
const label = (x, y, t, size = 13, c = "currentColor") =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${t}</text>`;
const svg = (body, w = 400, h = 240, extra = "") =>
  `<svg viewBox="0 0 ${w} ${h}" width="100%" ${extra}>${body}</svg>`;
function scenery() {
  let seed = 38,
    r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let sky = `<defs><linearGradient id="sky" x2="0.25" y2="1"><stop stop-color="#151d49"/><stop offset=".56" stop-color="#454c96"/><stop offset=".82" stop-color="#bd93c7"/><stop offset="1" stop-color="#f9b79c"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffdf99"/><stop offset="1" stop-color="#ffbb71" stop-opacity="0"/></radialGradient><linearGradient id="fade"><stop stop-color="#101837"/><stop offset=".28" stop-color="#121a3c" stop-opacity=".98"/><stop offset=".62" stop-color="#151945" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="260" fill="url(#sky)"/>`;
  sky += seq(155, () =>
    dot(
      350 + r() * 850,
      r() * 165,
      0.35 + r() * 0.96,
      "#fff",
      `opacity="${0.26 + r() * 0.7}"`,
    ),
  );
  sky += seq(
    6,
    (i) =>
      `<path transform="translate(${470 + r() * 700} ${12 + r() * 120})" fill="#fff" d="M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z"/>`,
  );
  sky += seq(
    18,
    (i) =>
      `<ellipse cx="${500 + r() * 710}" cy="${112 + r() * 70}" rx="${20 + r() * 95}" ry="${0.5 + r() * 3}" fill="#fed1de" opacity=".18"/>`,
  );
  for (let [j, c] of [
    "#8176ad",
    "#514f8d",
    "#333869",
    "#202755",
    "#131c40",
  ].entries()) {
    let y = 154 + 22 * j;
    let pts = Array.from({ length: 31 }, (_, i) => [
      40 * i,
      y +
        20 * Math.sin(i * 0.55 + j * 3) -
        r() * 26 +
        (j < 3 ? 0 : 19) -
        Math.max(0, i - 26) * 12,
    ]);
    let d = "M" + pts.join(" L");
    sky += '<path fill="' + c + '" d="' + d + 'V270H0Z"/>';
    if (j < 3)
      sky += pts
        .slice(1, -1)
        .map(([x, b], i) =>
          b < pts[i][1]
            ? `<path fill="#c1b1e5" opacity=".16" d="M${x} ${b}L${x - 40} ${pts[i][1]}l-24 30Z"/>`
            : "",
        )
        .join("");
    if (j >= 2)
      sky += seq(420, (i) => {
        let x = 400 + r() * 799,
          l = Math.floor(x / 40),
          b = pts[l][1] + (pts[l + 1][1] - pts[l][1]) * (x / 40 - l) + 4,
          h = 5 + r() ** 3 * (j === 4 ? 54 : 20);
        return `<path transform="translate(${x} ${b}) scale(${h / 30})" fill="${c}" d="M0 -30L-4 -16H-2L-6 -9H-3L-8 0H8L3 -9H6L2 -16H4Z"/>`;
      });
  }
  sky +=
    '<rect width="1200" height="260" fill="url(#fade)"/><path fill="#111937" d="M425 260L512 208H624L653 254H1023L1052 208H1150L1200 260Z"/>';
  sky +=
    line(
      "M570 205Q817 -135 1064 205",
      "#ffdc99",
      2.5,
      'stroke-dasharray="6 7"',
    ) +
    line("M570 205H1064M817 35V205", "#ffffff62", 1, 'stroke-dasharray="4 5"');
  sky +=
    line("M610 205A40 40 0 0 0 594 173", "#80ebeb") +
    label(621, 188, "θ", 18, "#a5ffff") +
    line("M570 205l60 -83m-17 7 17-7-1 18", "#75f4ef", 3) +
    label(601, 119, "v₀", 19, "#a5ffff");
  sky +=
    dot(570, 205, 6, "white") +
    dot(817, 35, 38, "url(#glow)") +
    dot(817, 35, 10, "#ffc069", 'stroke="#fff4be" stroke-width="3"') +
    dot(1064, 205, 5, "#ffda97") +
    line("M1064 203V163", "white") +
    '<path d="M1065 163l27 8-27 9Z" fill="#ff9772"/>';
  return svg(sky, 1200, 260, 'preserveAspectRatio="none"');
}
const coil = (x, y, h) =>
  line(
    "M" +
      x +
      " " +
      y +
      "v8" +
      seq(14, (i) => "l" + (i % 2 ? -23 : 23) + " " + (h - 16) / 15) +
      "l0 " +
      (h - 16) / 15 +
      "v8",
    "currentColor",
    3,
  );
function molecule(n = 2) {
  let points = [
    [],
    [
      [136, 94],
      [264, 94],
    ],
    [
      [155, 125],
      [245, 125],
    ],
    [
      [138, 112],
      [200, 137],
      [262, 112],
    ],
    [
      [160, 42],
      [247, 46],
      [156, 130],
      [247, 125],
    ],
  ][n];
  let ball = (x, y, r, c) =>
    dot(x, y, r, c) + dot(x, y, r, "url(#ball" + n + ")");
  return (
    `<defs><radialGradient id="ball${n}" cx=".32" cy=".24" r=".8"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#4c2130" stop-opacity=".36"/></radialGradient></defs>` +
    points
      .map(
        ([x, y]) =>
          line("M200 84L" + x + " " + y, "#957e76", 11) +
          line("M200 81L" + x + " " + (y - 3), "#fff6ec", 4),
      )
      .join("") +
    ball(200, 84, 31, ["", "#444664", "#f55a36", "#4472e1", "#384256"][n]) +
    points
      .map(([x, y]) => ball(x, y, 18, n === 1 ? "#ed6244" : "#fff9ee"))
      .join("")
  );
}
function art(id) {
  let axes = line("M58 60H222M140 8V112", "currentColor", 1, 'opacity=".5"');
  let b = {
    inherit:
      line(
        "M102 12C102 60 178 60 178 108M178 12C178 60 102 60 102 108",
        "currentColor",
        4,
      ) + line("M108 22H172M117 36H163M108 98H172M117 84H163"),
    sort: seq(6, (i) =>
      line(
        "M" + (85 + 22 * i) + " 96v-" + [30, 61, 44, 72, 16, 49][i],
        i === 2 ? "#f29a44" : "currentColor",
        14,
      ),
    ),
    market:
      line("M75 16V98H210") +
      line("M90 87L197 18", "currentColor", 4) +
      line("M90 18L197 87", "#19968d", 4) +
      dot(143, 52, 6),
    graph:
      axes +
      line("M53 91C99 91 100 -22 145 60S200 66 227 29", "currentColor", 4) +
      dot(111, 29, 5) +
      dot(176, 99, 5),
    spring:
      line("M101 12H179", "currentColor", 5) +
      coil(128, 13, 63) +
      '<rect x="119" y="74" width="42" height="32" rx="6" fill="currentColor"/>' +
      label(140, 95, "m", 16, "white") +
      line("M187 32v54m-6-8 6 8 6-8", "currentColor", 2),
    shape:
      '<g transform="translate(-43 -28) scale(.92)">' + molecule(2) + "</g>",
    calc:
      '<g transform="rotate(-12 140 60)"><rect x="106" y="14" width="68" height="92" rx="10" fill="currentColor"/><rect x="114" y="22" width="52" height="22" rx="4" fill="#edfaff"/>' +
      label(146, 39, "123", 16) +
      seq(
        12,
        (i) =>
          `<rect x="${115 + (i % 3) * 18}" y="${51 + Math.floor(i / 3) * 13}" rx="2" width="13" height="9" fill="${i === 11 ? "#ffbd60" : "white"}"/>`,
      ) +
      "</g>",
    unit:
      axes +
      dot(140, 60, 44, "none", 'stroke="currentColor" stroke-width="3"') +
      line("M140 60L171 29V60M159 60A19 19 0 0 0 153 47") +
      dot(171, 29, 5),
    vector:
      line(
        "M85 95L135 28L207 56M134 42L135 28L122 34M196 44L207 56L191 59",
        "currentColor",
        4,
      ) +
      line("M85 95L207 56", "currentColor", 3, 'stroke-dasharray="5 6"') +
      dot(85, 95, 5),
    quad:
      axes +
      line("M76 9Q140 189 204 9", "currentColor", 4) +
      dot(98, 60, 5) +
      dot(182, 60, 5),
    stats: seq(
      7,
      (i) =>
        `<rect x="${72 + 20 * i}" y="${100 - [15, 35, 57, 82, 65, 36, 19][i]}" width="16" height="${[15, 35, 57, 82, 65, 36, 19][i]}" rx="3" fill="currentColor" opacity="${0.45 + i * 0.08}"/>`,
    ),
    flight:
      line(
        "M54 96Q140 -52 226 96",
        "currentColor",
        3,
        'stroke-dasharray="5 6"',
      ) +
      dot(140, 22, 10) +
      line("M49 98H231"),
    slope:
      line("M75 100H205V22Z", "currentColor", 4) +
      '<rect transform="rotate(-31 140 60)" x="120" y="19" width="40" height="40" rx="4" fill="currentColor"/>',
    collision:
      dot(103, 60, 28) +
      dot(178, 60, 21) +
      line(
        "M40 60H66M55 50l11 10-11 10M235 60H209m10-10-10 10 10 10",
        "currentColor",
        3,
      ),
    moles:
      '<path d="M120 15h40m-34 0v32l-31 51q-3 6 4 6h82q7 0 4-6l-31-51V15" fill="none" stroke="currentColor" stroke-width="4"/><path d="M120 67q11-6 40 0l18 31h-76Z" fill="currentColor"/>' +
      dot(139, 49, 4) +
      dot(145, 31, 3),
    atom:
      seq(
        3,
        (i) =>
          `<ellipse transform="rotate(${60 * i} 140 60)" cx="140" cy="60" rx="56" ry="21" fill="none" stroke="currentColor" stroke-width="2.5"/>`,
      ) +
      dot(140, 60, 9) +
      dot(196, 60, 5),
    gas:
      line("M100 25V103H180V25M100 39H180M140 39V9", "currentColor", 5) +
      seq(9, (i) => dot(116 + (i % 3) * 23, 51 + Math.floor(i / 3) * 19, 5)),
  }[id];
  return svg(b, 280, 120);
}
