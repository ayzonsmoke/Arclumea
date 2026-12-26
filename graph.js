function graph() {
  $("#inputs").innerHTML =
    "<h3>Functions</h3>" +
    ["x² − 4", "x + 2", ""]
      .map(
        (v, i) =>
          `<label class="control" style="color:${["#8261f4", "#119e91", "#df7041"][i]}">${"fgh"[i]}(x)<input class="field" id="f${i}" value="${v}" placeholder="e.g. sin(x)"></label>`,
      )
      .join("") +
    `<div class="row"><button class="outline" id="trig">RADIANS</button><button class="outline" id="demo">Try waves</button></div><p>Use ^ for powers, pi, e, sqrt(x), abs(x), ln(x), log(x) or trig functions.</p><label>Trace at x<input type="number" step="any" class="field" id="trace" value="0"></label><div id="readout"></div><label class="row"><input type="checkbox" id="calculus"> Calculus on f(x)</label><div hidden id="bounds"><p>Signed integral bounds</p><div class="row"><input class="field" style="flex:1" aria-label="Lower limit" id="lo" type="number" value="0" step="any"><input class="field" style="flex:1" aria-label="Upper limit" id="hi" type="number" value="2" step="any"></div><div id="analysis"></div><p>Numerical estimates for smooth functions. Check for gaps or asymptotes first. The tangent uses the trace position.</p></div><div role="alert" id="msg"></div>`;
  $("#results").innerHTML =
    '<div class="row between"><h3>Plot</h3><div class="row"><button id="out" aria-label="Zoom out">−</button><button id="in" aria-label="Zoom in">+</button><button id="reset">Reset view</button><button id="png">PNG ↓</button></div></div><canvas aria-label="Function graph. Use trace or open the values table for numeric values."></canvas><p>Drag to pan. Tap a point to trace it. Circles on the axis mark estimated sign-changing roots.</p><details><summary>Table of values</summary><button class="outline" id="csv">Download CSV</button><small class="muted">Undefined values export as empty cells.</small><div class="scroll"></div></details>';
  let c = $("canvas"),
    ctx = c.getContext("2d"),
    deg = false,
    z = 38,
    cx = 0,
    cy = 0,
    drag,
    functions = [],
    colors = ["#8860ff", "#0baa98", "#e97d42"];
  function update() {
    let errors = [];
    functions = [0, 1, 2].map((i) => {
      const s = $("#f" + i).value.trim();
      try {
        return s ? compile(s, deg) : null;
      } catch (e) {
        errors.push("fgh"[i] + " • " + e.message);
        return null;
      }
    });
    $("#msg").textContent = errors.join(" · ");
    draw();
  }
  function draw() {
    const w = c.clientWidth,
      h = c.clientHeight;
    if (!w) return;
    c.width = w * 2;
    c.height = h * 2;
    ctx.scale(2, 2);
    ctx.fillStyle = dark ? "#19243a" : "white";
    ctx.fillRect(0, 0, w, h);
    const X = (x) => w / 2 + (x - cx) * z,
      Y = (y) => h / 2 - (y - cy) * z,
      x0 = cx - w / (2 * z),
      step = 2 ** Math.ceil(Math.log2(34 / z));
    function stroke(x, y, a, b, col, l = 1) {
      ctx.strokeStyle = col;
      ctx.lineWidth = l;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(a, b);
      ctx.stroke();
    }
    ctx.font = "12px Segoe UI";
    ctx.fillStyle = dark ? "#cdd7e7" : "#54637a";
    for (let d of [0, 1]) {
      let start = d ? cy - h / (2 * z) : x0,
        end = start + (d ? h : w) / z;
      for (let n = Math.ceil(start / step) * step; n <= end; n += step) {
        let col = n ? (dark ? "#303c55" : "#e6eaf3") : "#8994a8",
          x = X(n),
          y = Y(n);
        if (d) {
          stroke(0, y, w, y, col);
          if (n)
            ctx.fillText(
              fmt(n),
              Math.min(w - 35, Math.max(4, X(0) + 4)),
              y - 4,
            );
        } else {
          stroke(x, 0, x, h, col);
          ctx.fillText(fmt(n), x + 3, Math.min(h - 5, Math.max(15, Y(0) + 15)));
        }
      }
    }
    let t = +$("#trace").value,
      rows = [];
    stroke(X(t), 0, X(t), h, "#9e97dc");
    let f = functions[0];
    $("#bounds").hidden = !$("#calculus").checked;
    if (!$("#bounds").hidden) {
      let a = $("#lo").valueAsNumber,
        b = $("#hi").valueAsNumber;
      if (f && Number.isFinite(a + b + t) && $("#trace").value) {
        let m = Arc.derivative(f, t),
          I = Arc.integral(f, a, b);
        if (Number.isFinite(I)) {
          for (let j = 0; j < w; j++) {
            let x = x0 + j / z;
            if (x >= Math.min(a, b) && x <= Math.max(a, b))
              stroke(
                j,
                Y(0),
                j,
                Y(f(x)),
                f(x) > 0 ? "#8b72fa33" : "#ff993c44",
                1.2,
              );
          }
        }
        if (Number.isFinite(m)) {
          ctx.setLineDash([6, 4]);
          stroke(
            0,
            Y(f(t) + m * (x0 - t)),
            w,
            Y(f(t) + m * (x0 + w / z - t)),
            "#e3508b",
            2,
          );
          ctx.setLineDash([]);
        }
        $("#analysis").innerHTML = metrics([
          ["Gradient ≈", clean(m)],
          ["Integral ≈", clean(I)],
        ]);
      } else
        $("#analysis").textContent =
          "Enter f(x), a trace position and both limits.";
    }
    functions.forEach((f, i) => {
      if (!f) return;
      const point = (x, y) => {
        if (!Number.isFinite(y) || y < 0 || y > h) return;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 7);
        ctx.fillStyle = colors[i];
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 1;
        ctx.stroke();
      };
      let roots = [],
        last;
      ctx.beginPath();
      ctx.strokeStyle = colors[i];
      ctx.lineWidth = 2.6;
      for (let j = 0; j <= w * 2; j++) {
        let x = x0 + j / (2 * z),
          v = f(x),
          y = Y(v);
        if (Number.isFinite(y) && Math.abs(y) < 1e6) {
          if (
            last == null ||
            (Math.abs(y - Y(last)) > h &&
              Math.abs(Y(f(x - 0.25 / z)) - (y + Y(last)) / 2) > 5)
          )
            ctx.moveTo(j / 2, y);
          else ctx.lineTo(j / 2, y);
          if (last != null && ((v === 0 && last !== 0) || v * last < 0)) {
            let l = x - 0.5 / z,
              r = x;
            if (v !== 0)
              for (let k = 0; k < 40; k++) {
                let m = (l + r) / 2;
                if (f(m) * last > 0) l = m;
                else r = m;
              }
            if (Math.abs(f(r)) < 1e-7) roots.push(Math.abs(r) < 1e-10 ? 0 : r);
          }
          last = v;
        } else last = null;
      }
      ctx.stroke();
      roots.forEach((x) => point(X(x), Y(0)));
      point(X(t), Y(f(t)));
      rows.push([
        "fgh"[i] + "(" + fmt(t) + ")",
        fmt(f(t)) +
          (roots.length
            ? '<br><small style="font-size:12px">Roots ≈ ' +
              roots.slice(0, 6).map(fmt).join(", ") +
              "</small>"
            : ""),
      ]);
    });
    $("#readout").innerHTML = metrics(rows);
    $(".scroll").innerHTML =
      "<table><tr><th>x</th>" +
      functions
        .map((f, i) => (f ? "<th>" + "fgh"[i] + "(x)</th>" : ""))
        .join("") +
      "</tr>" +
      seq(13, (j) => {
        let x = t + (j - 6) * step;
        return (
          "<tr><td>" +
          fmt(x) +
          "</td>" +
          functions
            .map((f) => (f ? "<td>" + fmt(f(x)) + "</td>" : ""))
            .join("") +
          "</tr>"
        );
      }) +
      "</table>";
  }
  $("#inputs").oninput = update;
  $("#trig").onclick = (e) => {
    deg = !deg;
    e.target.textContent = deg ? "DEGREES" : "RADIANS";
    update();
  };
  $("#demo").onclick = () => {
    $("#f0").value = "sin(x)";
    $("#f1").value = "cos(x)";
    $("#f2").value = "";
    if (deg) $("#trig").click();
    $("#reset").click();
  };
  $("#reset").onclick = () => {
    cx = cy = 0;
    z = 38;
    $("#trace").value = 0;
    update();
  };
  $("#in").onclick = () => {
    z = Math.min(1400, z * 1.5);
    draw();
  };
  $("#out").onclick = () => {
    z = Math.max(0.25, z / 1.5);
    draw();
  };
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, cx, cy];
  };
  c.onpointermove = (e) => {
    if (!drag) return;
    cx = drag[2] - (e.clientX - drag[0]) / z;
    cy = drag[3] + (e.clientY - drag[1]) / z;
    draw();
  };
  c.onpointerup = (e) => {
    if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 4) {
      $("#trace").value = fmt(drag[2] + (e.offsetX - c.clientWidth / 2) / z);
      cx = drag[2];
      cy = drag[3];
    }
    drag = null;
    draw();
  };
  c.onpointercancel = () => (drag = null);
  $("#csv").onclick = () => {
    const lines = Array.from($(".scroll table").rows, (row) =>
      Array.from(row.cells, (cell) =>
        cell.textContent === "undefined" ? "" : cell.textContent,
      ).join(","),
    );
    const url = URL.createObjectURL(
      new Blob([lines.join("\r\n") + "\r\n"], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "Arclumea-values.csv";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  $("#png").onclick = () => {
    let a = document.createElement("a");
    a.download = "Arclumea-graph.png";
    a.href = c.toDataURL();
    a.click();
  };
  observer = new ResizeObserver(draw);
  observer.observe(c);
  window.onresize = draw;
  update();
}
