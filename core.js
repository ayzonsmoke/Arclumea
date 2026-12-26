const Arc = (() => {
  const fmt = (n) =>
    Number.isFinite(n) ? String(+n.toPrecision(9)) : "undefined";
  function compile(source, deg = false) {
    const s = source
      .toLowerCase()
      .replaceAll("π", "pi")
      .replaceAll("²", "^2")
      .replaceAll("×", "*")
      .replaceAll("÷", "/")
      .replaceAll("−", "-")
      .replace(/^\s*y\s*=/, "");
    if (s.length > 300) throw Error("Keep expressions under 300 characters.");
    const tokens =
      s.match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[^\s]/g) || [];
    const k = deg ? Math.PI / 180 : 1;
    const snap = (x, f) =>
      Number.isInteger(x / (deg ? 90 : Math.PI / 2)) && Math.abs(x) < 1e12
        ? Math.round(f(x * k))
        : f(x * k);
    const funcs = {
      sin: (x) => snap(x, Math.sin),
      cos: (x) => snap(x, Math.cos),
      tan: (x) => (Math.abs(Math.cos(x * k)) < 1e-14 ? NaN : Math.tan(x * k)),
      asin: (x) => Math.asin(x) / k,
      acos: (x) => Math.acos(x) / k,
      atan: (x) => Math.atan(x) / k,
      ln: Math.log,
      log: Math.log10,
      sqrt: Math.sqrt,
      abs: Math.abs,
      exp: Math.exp,
      cbrt: Math.cbrt,
      floor: Math.floor,
      ceil: Math.ceil,
    };
    let i = 0;
    function read(min = 0) {
      let t = tokens[i++],
        f;
      if (!t) throw Error("Enter a complete expression.");
      if (t === "-" || t === "+") {
        let a = read(3);
        f = (x) => (t === "-" ? -a(x) : a(x));
      } else if (t === "(" || Object.hasOwn(funcs, t)) {
        if (t !== "(" && tokens[i++] !== "(")
          throw Error("Use brackets, e.g. sin(30).");
        const a = read();
        if (tokens[i++] !== ")") throw Error("Missing closing bracket.");
        f =
          t === "("
            ? a
            : (x) => {
                const value = a(x);
                return Number.isFinite(value) ? funcs[t](value) : NaN;
              };
      } else if (t === "x") f = (x) => x;
      else if (t === "pi") f = () => Math.PI;
      else if (t === "e") f = () => Math.E;
      else if (!isNaN(+t)) f = () => +t;
      else throw Error("Unexpected " + t);
      while (i < tokens.length) {
        let op = tokens[i],
          implicit = /^[a-z(]/.test(op);
        if (implicit) op = "*";
        const p =
          op === "!"
            ? 5
            : op === "^"
              ? 4
              : ["*", "/"].includes(op)
                ? 2
                : ["+", "-"].includes(op)
                  ? 1
                  : 0;
        if (p <= min) break;

        if (!implicit) i++;
        const a = f;
        if (op === "!") {
          f = (x) => {
            let n = a(x),
              v = 1;
            if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
            while (n > 1) v *= n--;
            return v;
          };
          continue;
        }
        const b = read(op === "^" ? 3 : p);
        f = (x) => {
          const left = a(x),
            right = b(x);
          if (!Number.isFinite(left) || !Number.isFinite(right)) return NaN;
          return op === "+"
            ? left + right
            : op === "-"
              ? left - right
              : op === "*"
                ? left * right
                : op === "/"
                  ? left / right
                  : left ** right;
        };
      }
      return f;
    }
    const f = read();
    if (i !== tokens.length) throw Error("Check brackets and operators.");
    return (x) => {
      const value = f(x);
      return Number.isFinite(value) ? value : NaN;
    };
  }
  function flight(v, a, g) {
    const u = v * Math.cos((a * Math.PI) / 180),
      w = v * Math.sin((a * Math.PI) / 180),
      time = (2 * w) / g;
    return {
      time,
      h: (w * w) / (2 * g),
      r: u * time,
      at: (t) => [u * t, w * t - (g * t * t) / 2],
    };
  }
  function springs(k, j, mode) {
    return [(k * j) / (k + j), k + j, (k * 2 * j) / (k + 2 * j)][mode];
  }
  function collide(a, b, u, v, e) {
    const p = a * u + b * v;
    return [(p - b * e * (u - v)) / (a + b), (p + a * e * (u - v)) / (a + b)];
  }
  function quadratic(a, b, c) {
    if (!a) throw Error("a must be non-zero.");
    let d = b * b - 4 * a * c,
      h = -b / (2 * a),
      q = -(b + Math.sign(b || 1) * Math.sqrt(d)) / 2;
    return {
      d,
      h,
      k: -d / (4 * a),
      roots: d < 0 ? [] : d === 0 ? [h] : [q / a, c / q].sort((x, y) => x - y),
    };
  }
  function stats(x) {
    const a = x.slice().sort((a, b) => a - b),
      n = a.length,
      mean = a.reduce((a, b) => a + b, 0) / n;
    return {
      mean,
      median: (a[n >> 1] + a[(n - 1) >> 1]) / 2,
      sd: Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / n),
    };
  }
  function derivative(f, x) {
    let h = 1e-5 * Math.max(1, Math.abs(x)),
      a = (f(x) - f(x - h)) / h,
      b = (f(x + h) - f(x)) / h;
    if (
      !Number.isFinite(a + b) ||
      Math.abs(a - b) > 0.001 * Math.max(1, Math.abs(a), Math.abs(b))
    )
      return NaN;
    return (a + b) / 2;
  }
  function integral(f, a, b) {
    if (!Number.isFinite(a + b)) return NaN;
    function sum(n) {
      let h = (b - a) / n,
        total = f(a) + f(b);
      for (let i = 1; i < n; i++) total += (i % 2 ? 4 : 2) * f(a + i * h);
      return (total * h) / 3;
    }
    let p = sum(500),
      q = sum(1018);
    return Math.abs(p - q) < 1e-6 * Math.max(1, Math.abs(q)) ? q : NaN;
  }
  return {
    derivative,
    integral,
    fmt,
    compile,
    flight,
    springs,
    collide,
    quadratic,
    stats,
  };
})();
if (typeof module !== "undefined") module.exports = Arc;
