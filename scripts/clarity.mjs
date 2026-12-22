import { browser, base } from "./browser.mjs";
import assert from "node:assert/strict";

const label = process.argv[2] ?? "after";
const api = process.env.API ?? "gl";
try {
  const page = await browser.newPage({
    viewport: { width: 874, height: 348 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(120000);
  await page.goto(base + "?api=" + api);
  await page.waitForSelector("#hud");
  const size = () =>
    page
      .locator("canvas")
      .first()
      .evaluate((c) => [
        c.width,
        c.height,
        c.clientWidth,
        c.clientHeight,
        devicePixelRatio,
      ]);
  console.log(label, api, await size());
  await page.screenshot({ path: "evidence/" + label + api + ".png" });
  if (label !== "before") {
    assert.deepEqual(await size(), [1179, 469, 874, 348, 3]);
    await page.setViewportSize({ width: 800, height: 360 });
    await page.waitForFunction(
      () => document.querySelector("canvas").width === 1080,
    );
    await page.locator("#settings").tap();
    assert.match(await page.locator("dialog[open]").innerText(), /1080 × 486/);
    await page.locator("#resume").tap();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
