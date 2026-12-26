const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({
        viewport: { width: 1200, height: 840 },
        offline: true,
      }),
      errors = [];
    p.setDefaultTimeout(2500);
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e);
    });
    await p.goto(
      require("url").pathToFileURL(require("path").resolve("Arclumea.html"))
        .href,
    );
    await p.fill(".search input", "Hooke’s law");
    assert.equal(
      await p
        .locator(".card h3")
        .allTextContents()
        .then((t) => t.join()),
      "Spring lab",
    );
    await p.fill(".search input", "deviation standard");
    assert.equal(await p.innerText(".card h3"), "Statistics");
    await p.getByRole("button", { name: "Physics", exact: true }).click();
    await p.fill(".search input", "chemistry");
    await p.getByRole("button", { name: "Clear filters" }).click();
    assert.equal(await p.locator(".card").count(), 17);
    await p.keyboard.press("/");
    await p.keyboard.type("VSEPR");
    await p.keyboard.press("Enter");
    await p.waitForSelector("a[href='#practice/shape']");
    await p.keyboard.press("/");
    await p.keyboard.type("momentum");
    assert.equal(await p.innerText(".card h3"), "Collision lab");
    await p.keyboard.press("Escape");
    assert.equal(await p.locator(".card").count(), 17);
    await p.click('[aria-label="Save Spring lab"]');
    await p.reload();
    await p.click('nav a[href="#saved"]');
    await p.waitForSelector(".card:only-child");
    await p.click(".card a");
    await p.selectOption("#inputs select", "2");
    assert.match(await p.innerText("#results"), /133.333/);
    await p.fill(".search input", "graph");
    await p.click('a[href="#graph"]');
    await p.fill("#f0", "x^2-9");
    await p.fill("#trace", "4");
    assert.match(await p.innerText("#readout"), /7/);
    console.log(await p.innerText("#readout"));
    await p.check("#calculus");
    assert.match(await p.innerText("#analysis"), /8\b/);
    assert.match(await p.innerText("#analysis"), /-15.333/);
    await p.fill("#f1", "");
    await p.fill("#f2", "1/(x-4)");
    await p.click("summary");
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      p.click("#csv"),
    ]);
    const data = require("node:fs")
      .readFileSync(await download.path(), "utf8")
      .trimEnd()
      .split(/\r?\n/);
    assert.equal(data.length, 14);
    assert.equal(data[0], "x,f(x),h(x)");
    assert.equal(data[7], "4,7,");
    await p.click("summary");
    await p.click("#in");
    await p.click("#demo");
    await p.click("summary");
    if (process.env.CAPTURE) await p.screenshot({ path: "graph.png" });
    await p.click('nav a[href="#home"]');
    await p.click('a[href="#calc"]');
    await p.fill("#expr", "sin(30)^2+cos(30)^2");
    await p.press("#expr", "Enter");
    assert.equal(await p.innerText("#answer"), "1");
    await p.click('nav a[href="#home"]');
    await p.click('a[href="#calc"]');
    await p.fill("#expr", "2+3");
    await p.press("#expr", "Enter");
    for (const name of ["×", "4", "="])
      await p.getByRole("button", { name, exact: true }).click();
    assert.equal(await p.innerText("#answer"), "20");
    await p.press("#expr", "-");
    await p.press("#expr", "2");
    await p.press("#expr", "=");
    assert.equal(await p.innerText("#answer"), "18");
    await p.press("#expr", "7");
    assert.equal(await p.inputValue("#expr"), "7");
    await p.fill("#expr", "-3");
    await p.press("#expr", "Enter");
    await p.getByRole("button", { name: "²", exact: true }).click();
    assert.equal(await p.innerText("#answer"), "9");
    await p.press("#expr", "Escape");
    assert.equal(await p.inputValue("#expr"), "");
    await p.click('nav a[href="#home"]');
    await p.click(".hero a");
    const speed = p.locator(".exact").first();
    for (const bad of ["1000", "", "5.5"]) {
      await speed.fill(bad);
      await speed.blur();
      assert.equal(await p.isDisabled("#run"), true);
      assert.match(await p.innerText("#results"), /1 to 70/);
      assert.equal(await p.locator("#results .metrics").count(), 0);
    }
    await speed.press("Escape");
    assert.equal(await speed.inputValue(), "25");
    await speed.fill("30");
    assert.equal(
      await p.locator("input[type=range]").first().inputValue(),
      "30",
    );
    assert.equal(await p.isEnabled("#run"), true);
    await p.click("#run");
    await p.waitForTimeout(240);
    assert.doesNotMatch(await p.innerText("#clock"), /Ready/);
    await p.click('a[href="#practice/flight"]');
    await p.fill("#response", "-100");
    await p.click("#check");
    assert.match(await p.innerText("#feedback"), /Try again/);
    await p.click("#show");
    assert.match(await p.innerText("#feedback"), /Answer/);
    await p.click("#next");
    await p.evaluate(() => (window.print = () => {}));
    await p.getByText("Worksheet options", { exact: true }).click();
    await p.selectOption("#count", "3");
    await p.selectOption("#spacing", "1");
    await p.uncheck("#answers");
    await p.click("#sheet");
    assert.equal(await p.locator("aside .sheet").count(), 3);
    assert.equal(await p.locator("aside section").count(), 3);
    assert.doesNotMatch(await p.textContent("aside"), /Worked answers/);
    const pages = async () =>
      (await p.pdf({ preferCSSPageSize: true }))
        .toString("latin1")
        .match(/\/Type \/Page\b/g).length;
    assert.equal(await pages(), 3);
    await p.evaluate(() => window.onafterprint());
    await p.check("#answers");
    await p.click("#sheet");
    assert.equal(await pages(), 4);
    await p.evaluate(() => window.onafterprint());
    await p.evaluate(() => (window.print = () => {}));
    for (const id of await p.evaluate(() => tools.map((t) => t[0]))) {
      await p.evaluate((id) => {
        history.replaceState(null, "", "#practice/" + id);
        route();
        for (let i = 0; i < 100; i++) {
          const q = question(id);
          if (!isFinite(q[1]) || q.join("").includes("undefined"))
            throw Error(id);
        }
        document.querySelector("#sheet").click();
      }, id);
      assert.equal(await p.locator("aside section").count(), 6);
      if (id === "flight") {
        let pdf = await p.pdf({ preferCSSPageSize: true });
        console.log(
          "Print pages",
          pdf.toString("latin1").match(/\/Type \/Page\b/g).length,
        );
      }
      await p.evaluate(() => window.onafterprint());
      await p.evaluate(() => {
        let orig = question;
        question = (key) => {
          let q = orig(key);
          window.expected = q[1];
          return q;
        };
        practice(location.hash.split("/")[1]);
        question = orig;
        document.querySelector("#response").value = String(expected);
      });
      await p.click("#check");
      assert.match(await p.innerText("#feedback"), /Correct/);
    }
    await p.click('[aria-label="Toggle theme"]');
    await p.setViewportSize({ width: 375, height: 820 });
    for (let id of await p.evaluate(() => Object.keys(controls))) {
      await p.evaluate((id) => {
        history.replaceState(null, "", "#" + id);
        route();
        document.querySelectorAll("input[type=range]").forEach((e) => {
          e.value = e.max;
          e.dispatchEvent(new Event("input", { bubbles: true }));
        });
      }, id);
      if (["shape", "spring"].includes(id))
        if (process.env.CAPTURE)
          await p.screenshot({ path: "" + id + ".png", fullPage: true });
      assert.doesNotMatch(await p.innerText("#results"), /NaN|Infinity/);
    }
    for (let id of ["inherit", "sort", "market"]) {
      await p.evaluate((id) => {
        history.replaceState(null, "", "#" + id);
        route();
      }, id);
      if (id === "sort") {
        await p.fill("#inputs input", "3,2,1");
        for (let j = 0; j < 3; j++) await p.click("#step");
        assert.match(await p.innerText("#results"), /Sorted/);
      }
      if (id === "inherit") {
        await p.selectOption("#inputs label:first-of-type select", "aa");
        assert.match(await p.innerText("#results"), /50%/);
      }
      if (id === "market") assert.match(await p.innerText("#results"), /20/);
    }
    assert.equal(errors.length, 0);
    console.log("Offline flows passed");
  } finally {
    await b.close();
  }
})();
