import { page, browser, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
const hunt = process.argv[3] === "hunt";
const tag = process.argv[2] || "study";
try {
  const p = await page();
  await p.goto(base + "?api=gl&probe&q=2&fixed" + (hunt ? "&hunt" : ""));
  await p.waitForSelector("#hud", { timeout: 30000 });
  await p.screenshot({ path: "evidence/" + tag + "-play.jpg" });
  console.log(
    await p.evaluate((hunt) => {
      w.engine.stopRenderLoop();
      const g = getGame();
      const a = (hunt ? [4, 5, 6, 7, 8, 9] : [0, 1, 2, 3]).map((i) =>
        g.mobs.find((m) => m.kind === i),
      );
      g.mobs = a;
      a.forEach((m, i) =>
        Object.assign(m, {
          x: hunt
            ? [-4.56, -2.99, -1.47, 1.54, 3.05, 4.65][i]
            : [-3.45, -1.75, 1.63, 3.79][i],
          z: -3,
          state: "警戒",
          a: Math.PI,
        }),
      );
      g.a = Math.PI;
      const cam = w.scene.activeCamera;
      if (hunt)
        for (const group of w.scene.animationGroups)
          group.enableBlending = false;
      for (let i = 0; i < 5; i++) w.draw(g, 0.35, 0);
      return [
        w.scene.meshes
          .filter((m) => m.skeleton)
          .map((m) => m.name)
          .slice(-28),
        w.scene.animationGroups.length,
      ];
    }, hunt),
  );
  for (const [i, angle] of [
    [0, Math.PI],
    [1, 0],
    [2, Math.PI * 0.56],
  ]) {
    await p.evaluate(
      ({ angle, i, hunt }) => {
        const g = getGame();
        g.a = angle;
        g.mobs.forEach((m) => {
          m.a = angle;
          if (i) m.hp = 2;
        });
        w.draw(g, 0.03, 0);
        const cam = w.scene.activeCamera;
        cam.position.set(0.28, 2.46, -13.62);
        cam.setTarget(cam.position.clone().set(0.28, 1.72, -3));
        cam.fov = hunt ? 0.66 : 0.504;
        for (let k = 0; k < 3; k++) w.scene.render();
      },
      { angle, i, hunt },
    );
    await p.evaluate(() => (document.querySelector("#hud").hidden = true));
    await p.screenshot({ path: "evidence/" + tag + i + ".jpg", quality: 96 });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
