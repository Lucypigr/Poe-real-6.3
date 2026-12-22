import { browser, page, base, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const survey = process.env.SURVEY === "1";
const tag = process.argv[2],
  ids = process.argv.slice(3).map(Number);
const dir = "evidence/" + tag;
fs.mkdirSync(dir, { recursive: true });
try {
  const p = await page();
  if (survey) await p.setViewportSize({width: 640, height: 360});
  await p.addInitScript(() => {
    let s = 1101;
    Math.random = () =>
      (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await p.goto(base + "?probe&api=gl&q=" + (survey ? 0 : 1) + "&fixed&stress=20");
  await p.waitForSelector("#hud");
  await p.evaluate(async () => {
    w.engine.stopRenderLoop();
    const g = getGame();
    g.data.level = 8;
    g.mobs.length = 3;
    g.p = { x: 0, z: -2.5 };
    g.a = 0;
    w.scene.useConstantAnimationDeltaTime = true;
    w.draw(g, 2, 0);
    w.draw(g, 0.01, 0);
    await w.scene.whenReadyAsync();
  });
  let index = 0;
  for (const id of ids) {
    await p.evaluate((id) => {
      const g = getGame();
      g.p = { x: 0, z: -2.5 };
      g.a = 0;
      g.action = -1;
      g.hp = g.max;
      g.mine = undefined;
      g.pending.length = 0;
      g.dots.clear();
      g.brands.clear();
      g.guard = undefined;
      g.mp = g.mana;
      g.spirits.length = g.fields.length = g.shots.length = g.fx.length = 0;
      g.cd.fill(0);
      g.mobs.forEach((m, i) =>
        Object.assign(m, {
          x: [0, -1.5, 1.8][i],
          z: [id === 2 ? 3 : -0.25, 0.65, 1.45][i],
          hp: 5000,
          cd: id === 34 ? 0 : 999,
          wind: 0,
          a: Math.PI,
          hit: 0,
          slow: 0,
        }),
      );
      w.draw(g, 2, 0);
      w.draw(g, 0.01, 0);
      if (!g.cast(id, id >= 8 ? undefined : 0)) throw Error("cast " + id);
    }, id);
    for (let frame = 0; frame < (survey ? 12 : 20); frame++) {
      const data = await p.evaluate(async (steps) => {
        const g = getGame();
        for (let i = 0; i < steps; i++) g.tick(1 / 60);
        if (g.mine && g.clock > g.mine.end - 4) g.cast(33);
        const events = g.fx.splice(0);
        events.forEach(w.effect);
        w.draw(g, steps / 60, 0);
        if (events.length) {
          await w.scene.whenReadyAsync();
          w.scene.render();
        }
        return document
          .querySelector("canvas")
          .toDataURL("image/jpeg", 0.956)
          .split(",")[1];
      }, survey ? 10 : 6);
      fs.writeFileSync(
        dir + "/" + String(index++).padStart(3, "0") + ".jpg",
        Buffer.from(data, "base64"),
      );
    }
    console.log("captured", id);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
