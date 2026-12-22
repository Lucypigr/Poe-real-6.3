import { page, base, browser, errors } from "./browser.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const tag = process.argv[2],
  q = +(process.argv[3] ?? 2),
  dir = "evidence/" + tag;
fs.mkdirSync(dir, { recursive: true });
try {
  const p = await page();
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.addInitScript(() => {
    let seed = 1101;
    Math.random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await p.goto(base + "?probe&fixed&api=gl&hunt&q=" + q);
  await p.waitForSelector("#hud", { timeout: 150000 });
  await p.evaluate(() => {
    w.engine.stopRenderLoop();
    const g = getGame();
    g.data.level = 8;
    g.hp = g.max;
    window.army = g.mobs.slice();
    w.scene.useConstantAnimationDeltaTime = true;
  });
  for (const n of process.argv.slice(4)) {
    const data = await p.evaluate(async (n) => {
      const g = getGame(),
        s = w.scene,
        c = s.activeCamera;
      const z =
        {
          gate: -3,
          choir: 4,
          stair: 11,
          crypt: 19,
          boss: 25,
          king: 26,
          heroes: 0,
          foes: 1,
        }[n] ?? 0;
      g.p = { x: 0, z };
      g.a = 0;
      g.action = -1;
      g.mobs = army.slice();
      if (n === "heroes" || n === "foes") {
        g.mobs = n === "heroes" ? [] : army.slice(0, 6);
        g.mobs.forEach((m, i) =>
          Object.assign(m, {
            x: ((i % 3) - 1) * 2,
            z: 2 + 2 * Math.floor(i / 3),
          }),
        );
      }
      if (n === "king") g.mobs.at(-1).hp = 195;
      for (const m of g.mobs) Object.assign(m, { cd: 60, wind: 0 });
      w.draw(g, 2, 0);
      w.draw(g, 0.01, 0);
      await s.whenReadyAsync();
      if (["heroes", "foes", "king"].includes(n)) {
        const t = c.getTarget().clone();
        t.y += n === "king" ? 1.85 : 1;
        t.z += n === "foes" ? 2.5 : n === "king" ? 2 : 0;
        c.position.copyFrom(t);
        c.position.x += n === "heroes" ? 1.75 : 1;
        c.position.z += n === "heroes" ? 2.7 : n === "foes" ? -7 : -5.3;
        c.position.y += n === "foes" ? 4 : 1.25;
        c.setTarget(t);
      }
      s.render();
      return document
        .querySelector("canvas")
        .toDataURL("image/png")
        .split(",")[1];
    }, n);
    fs.writeFileSync(dir + "/" + n + q + ".png", Buffer.from(data, "base64"));
    console.log(n, q);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
