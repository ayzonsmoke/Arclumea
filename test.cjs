const assert = require("node:assert/strict"),
  { compile, stats, flight, springs, quadratic, collide } = require("./core");
let checks = 0;
for (const expression of [
  "1/0",
  "1/(1/0)",
  "atan(1/0)",
  "sqrt(-1)^0",
  "1/exp(1000)",
  "atan(ln(0))",
  "1/(x-3)",
]) {
  assert.ok(Number.isNaN(compile(expression)(3)), expression);
}
near(compile("1/(1/x)")(4), 4);
near(compile("atan(1)", true)(), 45);
function near(x, y) {
  assert.ok(Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(y)), x + " ≠ " + y);
  checks++;
}
for (let [s, a] of Object.entries({
  "2^3^2": 512,
  "2^-3": 0.125,
  "-2^2": -4,
  "(-2)^2": 4,
  "2pi": 2 * Math.PI,
  "2(x+1)": 8,
  "(x-2)(x+2)": 5,
  "2sin(pi/2)": 2,
  "3!+sqrt(25)": 11,
  "ln(e)+log(100)": 3,
  "2e-3": 0.002,
  "cos(pi/2)": 0,
  "abs(-3)": 3,
  "x² − 4": 5,
}))
  near(compile(s)(3), a);
for (let s of [
  "",
  "1+",
  "2..2",
  "1 2",
  "alert(1)",
  "a.b",
  "(2",
  "sin x",
  "2)3",
  "x=2",
  "1;",
  "constructor()",
])
  assert.throws(() => compile(s));
near(compile("asin(.5)", true)(), 30);
assert.ok(Number.isNaN(compile("tan(90)", true)()));
near(springs(200, 200, 2), 400 / 3);
near(stats([1, 2, 3, 4]).sd, Math.sqrt(1.25));
for (let i = 1; i < 90; i++) {
  let p = flight(20, i, 9.81);
  near(p.at(p.time)[1], 0);
  near(p.at(p.time / 2)[1], p.h);
  near(p.r, flight(20, 90 - i, 9.81).r);
  for (let j = 1; j <= 20; j++) {
    let [x, y] = collide(i, j, 8, -2, 1);
    near(i * x + j * y, i * 8 - j * 2);
    near(i * x * x + j * y * y, i * 64 + j * 4);
    let roots = quadratic(1, i - j, -i * j).roots;
    near(roots[0], -i);
    near(roots[1], j);
  }
}
const { integral, derivative } = require("./core");
for (let i = 1; i <= 50; i++) {
  near(
    derivative((x) => x * x, i),
    2 * i,
  );
  near(
    integral((x) => x * x, 0, i),
    i ** 3 / 3,
  );
}
assert.ok(Number.isNaN(derivative(Math.abs, 0)));
assert.ok(Number.isNaN(integral((x) => 1 / x, -1, 1)));
console.log(checks, "numeric checks passed");
