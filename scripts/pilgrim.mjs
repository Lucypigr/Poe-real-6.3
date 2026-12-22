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
  await p.goto(base + "?api=gl&fixed&probe&q=1");
  await p.waitForSelector("#hud");
  await p.evaluate(() => {
    w.engine.stopRenderLoop();
    window.drawCourt = (steps = 0, march = false) => {
      const g = getGame(),
        a = g.data.atlas.run,
        r = a.rooms[a.at];
      const dist = (t) => Math.hypot(t.x - g.p.x, t.z - g.p.z);
      const angle = (t) => Math.atan2(t.x - g.p.x, t.z - g.p.z);
      for (let i = 0; i < steps; i++) {
        if (march) {
          g.tick(1 / 60, { x: 0, z: 1 });
          continue;
        }
        if (
          !g.mobs.length &&
          !["warning", "active"].includes(r.state) &&
          g.action < 0
        )
          break;
        if (g.action < 0)
          for (const id of [1, 3, 2, 4, 0]) if (g.cast(id)) break;
        const m = g.mobs[0],
          dir = m ? angle(waypoint(r, g.p, m)) : 0;
        g.tick(
          1 / 60,
          m && dist(m) > 2
            ? { x: Math.sin(dir), z: Math.cos(dir) }
            : { x: 0, z: 0 },
        );
        if (!g.hp) throw Error("fallen " + a.seed + " " + a.at);
      }
      if (steps >= 3600) {
        if (g.mobs.length) throw Error("blocked " + a.seed);
        const k = r.doors.indexOf(a.at + 1),
          t =
            r.kind === 7
              ? { x: 0, z: r.h - 1 }
              : { x: [0, r.w, 0, -r.w][k], z: [r.h, 0, -r.h, 0][k] };
        for (let i = 0; i < 320 && dist(t) > 0.08; i++) {
          const to = waypoint(r, g.p, t);
          g.move(g.p, angle(to), Math.min(0.12, dist(to)));
        }
        ui();
        if (document.querySelector("#use").hidden)
          throw Error(
            "no door " + JSON.stringify([a.at, t, g.p, r.state, g.action]),
          );
        document.querySelector("#use").click();
        if (getGame() === g) throw Error("no crossing");
        return;
      }
      for (const f of g.fx.splice(0))
        w.effect(f.id === 86 ? { ...f, id: 7 } : f);
      w.engine.beginFrame();
      w.draw(g, 0.19, steps ? 1 : 0);
      ui();
      w.engine.endFrame();
    };
  });
  let frame = 0;
  const snap = async (name) => {
    const jpg = await p.screenshot({
      path: "evidence/" + name + ".jpg",
      quality: 93,
    });
    if (process.env.FILM)
      (await import("node:fs")).writeFileSync(
        "evidence/explore" + String(frame++).padStart(3, "0") + ".jpg",
        jpg,
      );
  };
  const draw = (n = 0, m = false) =>
    p.evaluate(([n, m]) => drawCourt(n, m), [n, m]);
  await tap("#realm");
  for (let z = 0; z < 6; z++) {
    await tap('[data-zone="' + z + '"]');
    const time = Date.now();
    await tap("#embark");
    await p.waitForFunction((z) => getGame().data.atlas.run?.zone === z, z);
    const [seed, boss] = await p.evaluate(() => {
      const a = getGame().data.atlas.run;
      return [a.seed, a.boss];
    });
    console.log("start", z, seed, boss, "entry ms", Date.now() - time);
    if (!z && process.env.FILM) {
      for (let i = 0; i < 6; i++) {
        await draw(i === 0 ? 4 : 6, true);
        await snap("march" + i);
      }
    } else await draw(34, true);
    await p.waitForTimeout(250);
    await draw(15, true);
    await snap("court" + z);
    for (let i = 0; i <= boss; i++) {
      if (i === 1 || i === boss) {
        if (!z && i === 1 && process.env.FILM) {
          for (let j = 0; j < 8; j++) {
            await draw(4);
            await snap("contact" + j);
          }
        } else await draw(32);
        await draw(23);
        await snap((i === 1 ? "fight" : "chief") + z);
      }
      if (i === boss) {
        await tap("#mini");
        await snap("chart" + z);
        await tap(".close");
      }
      if (z === 0 && i > 1 && i < boss && process.env.FILM) {
        await draw(27);
        await snap("route" + i);
      }
      await draw(3600);
    }
    console.log(
      "win",
      z,
      await p.evaluate(() => [
        getGame().data.wins,
        getGame().data.atlas.unlocked,
        w.scene.meshes.length,
      ]),
    );
    assert.equal(await p.evaluate(() => getGame().data.wins), z + 1);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
