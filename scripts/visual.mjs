import { browser, page, base, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
// Keep camera, actor positions, simulation time, pose and skill start identical.
const tag = process.argv[2];
try {
  const p = await page();
  await p.addInitScript(() => {
    let i = 836;
    Math.random = () =>
      (i = (Math.imul(i, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await p.goto(base + "?probe&api=gl&q=1&fixed&stress=20");
  await p.waitForSelector("#hud");
  await p.evaluate(() => {
    w.engine.stopRenderLoop();
    const g = getGame();
    g.mobs.length = 3;
    g.p = { x: 0, z: -2.5 };
    g.mobs.forEach((m, i) =>
      Object.assign(m, {
        x: [0, -2, 2][i],
        z: [-0.3, 1, 2][i],
        hp: 5000,
        wind: 0,
        cd: 999,
        slow: 0,
        hit: 0,
      }),
    );
    w.scene.animationsEnabled = false;
    w.draw(g, 0.25, 0);
    w.draw(g, 1.5, 0);
  });
  for (let id = 0; id < 6; id++) {
    const jpg = await p.evaluate((id) => {
      const g = getGame();
      // Let the prior skill fully expire in the renderer, then reset the rig.
      g.p = { x: 0, z: -2.5 };
      g.a = 0;
      g.action = -1;
      g.shots.length = 0;
      g.fx.length = 0;
      g.mobs.forEach((m, i) =>
        Object.assign(m, {
          x: [0, -2, 2][i],
          z: [id === 2 ? 3 : -0.3, 1, 2][i],
          a: Math.PI,
          hit: 0,
          wind: 0,
          slow: 0,
          cd: 999,
        }),
      );
      w.draw(g, 2, 0);
      g.cd.fill(0);
      g.mp = 100;
      if (!g.cast(id, 0)) throw Error("cast");
      for (let i = 0; i < [12, 22, 25, 27, 20, 6][id]; i++) g.tick(1 / 60);
      g.fx.splice(0).forEach(w.effect);
      w.draw(g, 0.045, 0);
      w.draw(g, 0.028, 0);
      return document
        .querySelector("canvas")
        .toDataURL("image/jpeg", 0.95)
        .split(",")[1];
    }, id);
    fs.writeFileSync(
      "evidence/" + tag + "-skill" + id + ".jpg",
      Buffer.from(jpg, "base64"),
    );
  }
  for (const z of [6, 13, 18]) {
    const img = await p.evaluate((z) => {
      const g = getGame();
      g.p = { x: 0, z };
      g.action = -1;
      g.fx.length = 0;
      for (let j = 0; j < 3; j++) w.draw(g, 1, 0);
      return document
        .querySelector("canvas")
        .toDataURL("image/jpeg", 0.95)
        .split(",")[1];
    }, z);
    fs.writeFileSync(
      "evidence/" + tag + "-hall" + z + ".jpg",
      Buffer.from(img, "base64"),
    );
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
