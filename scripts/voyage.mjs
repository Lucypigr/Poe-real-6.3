import { page, browser, errors, base } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  const tap = (s) => p.locator(s).tap();
  await p.addInitScript(() => {
    if (!localStorage.getItem("rift-oath.m01"))
      localStorage.setItem(
        "rift-oath.m01",
        JSON.stringify({
          version: 1,
          level: 16,
          xp: 0,
          wins: 0,
          bag: [],
          gear: [null, null, null, null],
          bar: [0, 1, 2, 3, 4, 5],
          sockets: Array.from({ length: 12 }, () => []),
        }),
      );
  });
  await p.goto(base + "?api=" + (process.env.API || "gl") + "&fixed&probe&q=0");
  await p.waitForSelector("#hud");
  await tap("#realm");
  await p.screenshot({ path: "evidence/choices6.jpg" });
  await tap("#embark");
  await p.waitForSelector("#mini");
  await p.waitForTimeout(2000);
  await p.screenshot({ path: "evidence/room0.jpg" });
  console.log(
    await p.evaluate(() => [
      w.engine.name,
      getGame().data.atlas.run.seed,
      w.scene.meshes.length,
    ]),
  );
  console.log(
    "normal loop",
    await p.evaluate(() => ({
      loadMs: readyMs(),
      frames: sample.length,
      activeMeshes: w.scene.getActiveMeshes().length,
      draws: w.engine._drawCalls?.current ?? null,
      heap: performance.memory?.usedJSHeapSize ?? null,
    })),
  );
  const seed = await p.evaluate(() => getGame().data.atlas.run.seed);
  await tap("#mini");
  await tap("#in");
  assert.match(
    await p.locator("#mapPaper svg").evaluate((e) => e.style.transform),
    /scale\(1.4\)/,
  );
  await tap("#center");
  await p.screenshot({ path: "evidence/map6.jpg" });
  await tap(".close");
  await p.reload();
  await p.waitForSelector("#mini");
  assert.equal(await p.evaluate(() => getGame().data.atlas.run.seed), seed);
  await tap("#mini");
  await tap("#quitRun");
  await tap("#confirmLeave");
  await tap(".close");
  await p.waitForSelector("#mini", { state: "hidden" });
  assert.equal(await p.evaluate(() => getGame().data.atlas.run), null);
  assert.deepEqual(errors, []);
  console.log("PASS entry & rejoin");
} finally {
  await browser.close();
}
