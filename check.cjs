const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const fs = require("node:fs");
assert.deepEqual(
  fs.readFileSync("index.html"),
  fs.readFileSync("Arclumea.html"),
  "Rebuild both entry points before deployment",
);
(async () => {
  let browser = await chromium.launch({ channel: "chrome" });
  try {
    let p = await browser.newPage(),
      errors = [];
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e);
    });
    p.setDefaultTimeout(2000);
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("Arclumea.html"))
        .href,
    );
    for (let width of [1360, 390, 320, 768]) {
      await p.setViewportSize({ width, height: 900 });
      if (process.env.CAPTURE)
        await p.screenshot({ path: "arc" + width + ".png" });
      for (let id of [
        "home",
        ...(await p.evaluate(() => tools.map((t) => t[0]))),
      ]) {
        await p.evaluate((id) => {
          history.replaceState(null, "", "#" + id);
          route();
        }, id);
        let msg = await p.evaluate(() => [
          document.body.scrollWidth > innerWidth,
          document.querySelector("[role=alert]")?.textContent,
        ]);
        assert.ok(!msg.some(Boolean), JSON.stringify([width, id, msg]));
      }
      await p.evaluate(() => {
        history.replaceState(null, "", "#home");
        route();
      });
    }
    assert.equal(errors.length, 0);
  } finally {
    await browser.close();
  }
})();
