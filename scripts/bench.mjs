import { page, browser, base } from "./browser.mjs";
try {
  for (const mode of process.argv.slice(2)) {
    const [api, q, n] = mode.split("-");
    const p = await page();
    try {
      await p.goto(base + "?probe&api=" + api + "&q=" + q + "&stress=" + n);
      await p.waitForSelector("#hud", { timeout: 55000 });
      await p.screenshot({ path: "evidence/" + mode + ".jpg" });
      await p.waitForFunction(() => sample.length >= 12, null, {
        timeout: 120000,
      });
      console.log(
        mode,
        await p.evaluate(() => [
          w.engine.name,
          getGame().mobs.length,
          Math.round(readyMs()),
          Math.round(performance.memory?.usedJSHeapSize / 1048576),
          w.engine._drawCalls.current,
          (12000 / sample.slice(-12).reduce((a, b) => a + b)).toFixed(2),
          Math.round(sample.slice(-12).reduce((a, b) => a + b) / 12),
        ]),
      );
    } catch (e) {
      console.log(
        mode,
        e.message.slice(0, 130),
        await p
          .locator("#loading")
          .innerText()
          .catch(() => ""),
      );
    }
    await p.close();
  }
} finally {
  await browser.close();
}
