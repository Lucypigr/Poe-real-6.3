import { browser, page, base, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const [api = "gl", scene = "battle", seconds = "60", stress = "20", q = "1"] =
  process.argv.slice(2);
const dir =
  "evidence/" +
  (process.argv[7] ?? "") +
  [api, scene, seconds, stress, q].join("-");
try {
  const p = await page(true);
  await p.context().grantPermissions(["clipboard-write", "clipboard-read"]);
  await p.goto(base + "?perf=1");
  await p.waitForSelector("#choose");
  await p.evaluate(() =>
    localStorage.setItem("rift-oath.m01", "preserve-this"),
  );
  for (const [key, val] of Object.entries({ api, seconds, stress, q, scene }))
    await p.locator("select[name=" + key + "]").selectOption(val);
  assert.equal(await p.locator("select[name=stress]").inputValue(), stress);
  if (process.argv[8] === "auto")
    await p.selectOption("select[name=scale]", "auto");
  await p.screenshot({ path: "evidence/choose.jpg" });
  await p.locator("#choose button").tap();
  await p.waitForFunction(() =>
    document.querySelector("output")?.textContent.includes("FPS"),
  );
  await p.screenshot({ path: dir + ".jpg" });
  await p.locator("#copy").tap();
  const report = () => p.evaluate(() => navigator.clipboard.readText());
  const early = await report();
  console.log("started", early.slice(0, 310));
  assert(early.includes(api === "gl" ? "WebGL 2" : "WebGPU"));
  assert(early.includes(stress + " 隻"));
  await p.waitForSelector("#meter.finished", {
    timeout: Number(seconds) * 1000 + 60000,
  });
  await p.locator("#copy").tap();
  const final = await report();
  assert.equal(final, await p.locator("#meter pre").textContent());
  assert(final.includes("已完成"));
  if (Number(q) >= 2)
    assert(
      Number(final.split("post passes ")[1]) > 0,
      "camera post passes missing",
    );
  assert.equal(
    await p.evaluate(() => localStorage.getItem("rift-oath.m01")),
    "preserve-this",
  );
  fs.writeFileSync(dir + ".txt", final);
  console.log(final);
  await p.screenshot({ path: dir + "-done.jpg" });
  await p.locator("#restart").tap();
  await p.waitForSelector("#choose");
  assert.equal(await p.locator("select[name=api]").inputValue(), api);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
