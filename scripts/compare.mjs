import { page, browser, base, errors } from "./browser.mjs";
import fs from "node:fs";
const tag = process.argv[2];
try {
  for (const api of ["gl", "gpu"]) {
    for (const n of [20, 50, 100, 0]) {
      const p = await page();
      await p.goto(
        base + "?api=" + api + "&probe&fixed&q=" + (n ? 0 : 2) + "&stress=" + n,
      );
      await p.waitForSelector("#hud");
      const data = await p.evaluate(async () => {
        const { engine: e, scene: s } = w;
        const rows = [];
        let start = 0,
          anim = 0;
        s.onBeforeAnimationsObservable.add(() => (start = performance.now()));
        s.onAfterAnimationsObservable.add(
          () => (anim = performance.now() - start),
        );
        return await new Promise((resolve) => {
          const obs = s.onAfterRenderObservable.add(() => {
            rows.push([
              e.getDeltaTime(),
              performance.now() - start,
              anim,
              e._drawCalls.current,
              s.getActiveMeshes().length,
              s.getActiveIndices() / 3,
            ]);
            if (rows.length === 23) {
              s.onAfterRenderObservable.remove(obs);
              const a = rows.slice(3);
              resolve({
                resolution: [e.getRenderWidth(), e.getRenderHeight()],
                skeletons: s.skeletons.length,
                materials: s.materials.length,
                meshes: s.meshes.length,
                frames: a.length,
                avg: a[0].map(
                  (_, i) =>
                    +(a.reduce((sum, r) => sum + r[i], 0) / a.length).toFixed(
                      2,
                    ),
                ),
                p95: a.map((r) => r[0]).sort((x, y) => x - y)[18],
                gpuTimer: !!e.getCaps().timerQuery,
              });
            }
          });
        });
      });
      console.log(api, n, JSON.stringify(data));
      if (n === 20 && api === "gl") {
        await p.evaluate(() => {
          w.engine.stopRenderLoop();
          const g = getGame();
          g.mobs.forEach((m) => (m.cd = 100));
        });
        for (const id of [-1, 0, 1, 2, 3, 4, 5]) {
          const img = await p.evaluate((id) => {
            const g = getGame();
            if (id >= 0) {
              g.action = -1;
              g.mp = 100;
              g.cd.fill(0);
              g.cast(id, 0);
              for (let i = 0; i < [12, 22, 19, 27, 19, 6][id]; i++)
                g.tick(1 / 60);
              g.fx.splice(0).forEach(w.effect);
            }
            w.draw(g, 0.04, 0);
            return document
              .querySelector("canvas")
              .toDataURL("image/jpeg", 0.94)
              .split(",")[1];
          }, id);
          fs.writeFileSync(
            "evidence/" + tag + id + ".jpg",
            Buffer.from(img, "base64"),
          );
        }
      }
      await p.close();
    }
  }
  if (errors.length) throw Error(errors.join(","));
} finally {
  await browser.close();
}
