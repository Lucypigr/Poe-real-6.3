// Supplementary diagnostic only. Forced collection invalidates timing comparisons.
import { page, base, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  const c = await p.context().newCDPSession(p);
  await p.goto(
    base +
      "?perf=run&probe&api=gpu&stress=100&scene=battle&seconds=60&scale=fixed&q=1",
  );
  await p.waitForFunction(() =>
    document.querySelector("output")?.textContent.includes("100 隻"),
  );
  const heap = async () =>
    +((await c.send("Runtime.getHeapUsage")).usedSize / 1048576).toFixed(2);
  const measure = async (tag) => {
    const before = await heap();
    await c.send("HeapProfiler.collectGarbage");
    const after = await heap();
    console.log(
      tag,
      JSON.stringify({
        before,
        after,
        ...(await p.evaluate(() => ({
          meshes: w.scene.meshes.length,
          materials: w.scene.materials.length,
          skeletons: w.scene.skeletons.length,
          mobs: getGame().mobs.length,
        }))),
      }),
    );
  };
  await measure("running MiB");
  await p.waitForSelector("#meter.finished", { timeout: 110000 });
  await measure("finished MiB");
  await p.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pagehide", { persisted: false }),
    ),
  );
  await measure("disposed MiB");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
