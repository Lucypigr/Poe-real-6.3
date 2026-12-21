import { page, browser, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
// Exercise both the real settings menu and a DPR=3 mobile surface.
try {
  const p = await page(true);
  const c = await p.context().newCDPSession(p);
  await c.send("Emulation.setDeviceMetricsOverride", {
    width: 844,
    height: 390,
    deviceScaleFactor: 3,
    mobile: true,
  });
  await p.goto(base + "?probe&api=gl&q=1");
  await p.waitForSelector("#hud");
  const dims = await p.evaluate(() => [
    devicePixelRatio,
    innerWidth,
    innerHeight,
    w.engine.getRenderWidth(),
    w.engine.getRenderHeight(),
    w.engine.isWebGPU,
  ]);
  console.log("DPR", dims);
  assert.equal(dims[0], 3);
  assert(dims[3] <= dims[1] && dims[4] <= dims[2] && !dims[5]);
  await p.locator("#settings").tap();
  await p.selectOption("#quality", "2");
  await p.selectOption("#api", "gpu");
  await p.locator("#apply").tap();
  await p.waitForURL(/api=gpu/);
  await p.waitForSelector("#hud");
  assert(
    await p.evaluate(
      () =>
        w.engine.isWebGPU &&
        w.shadows?.getShadowMap().getRenderWidth() === 1024,
    ),
  );
  const samples = await p.evaluate(async () => {
    const g = getGame(),
      s = w.scene;
    w.engine.stopRenderLoop();
    const rows = [];
    const draw = () => w.draw(g, 0.12, 0);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 6; j++)
        w.effect({ id: j, p: g.p, a: 0, to: { x: 2, z: 1 } });
      g.shots.push({ x: 0, z: 0, a: 0, left: 5 });
      draw();
      g.shots.length = 0;
      for (let k = 0; k < 11; k++) draw();
      rows.push([
        s.meshes.length,
        s.materials.length,
        s.skeletons.length,
        s.textures.length,
      ]);
      await new Promise((res) => requestAnimationFrame(res));
    }
    return rows;
  });
  console.log("settled", samples);
  assert.deepEqual(samples[2], samples[1]);
  const disposed = await p.evaluate(() => {
    window.dispatchEvent(
      new PageTransitionEvent("pagehide", { persisted: false }),
    );
    return [
      w.scene.isDisposed,
      w.engine.isDisposed,
      w.scene.meshes.length,
      w.scene.materials.length,
    ];
  });
  console.log("disposed", disposed);
  assert.deepEqual(disposed, [true, true, 0, 0]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
