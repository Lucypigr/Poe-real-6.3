import { browser, page, errors, base } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  const arms = process.env.ARMED ? await import("../src/arsenal.ts") : null;
  await p.addInitScript(() => {
    if (!localStorage.getItem("rift-oath.m01"))
      localStorage.setItem(
        "rift-oath.m01",
        JSON.stringify({
          version: 1,
          level: 8,
          xp: 0,
          gear: [null, null, null, null],
          wins: 3,
          bag: [],
          bar: [0, 1, 2, 3, 4, 5],
          sockets: Array.from({ length: 12 }, () => []),
        }),
      );
  });
  await p.goto(
    base + "?api=" + (process.env.API ?? "gl") + "&probe&q=0&fixed&hunt",
  );
  await p.waitForSelector("#hud");
  const tap = (s) => p.locator(s).tap();
  await p.evaluate(() => {
    w.engine.stopRenderLoop();
    window.original = getGame().mobs;
    window.stage = () => {
      const g = getGame();
      g.mobs = [original.at(-1), original[0], original[1], original[2]].map(
        (o, i) => ({
          ...o,
          x: [0, 1, -1, 1][i],
          z: [-1.4, -1.6, -1, 1][i],
          cd: 0,
        }),
      );
      g.p = { x: 0, z: -3 };
      g.a = 0;
      g.hp = g.max;
      g.mp = g.mana;
      g.cd.fill(0);
      g.action = -1;
      g.fx.length = 0;
      g.dots.clear();
      g.pending.length = 0;
      g.shots.length = g.spirits.length = g.fields.length = 0;
      g.guard = g.thorns = g.mine = undefined;
      g.random = () => 0.13;
      window.hits = [];
      g.onDamage = (e) => hits.push([e.skill, e.amount, e.depth]);
      w.draw(g, 1, 0);
    };
  });
  const ids = [12, 17, 19, 21, 22, 23, 24, 25, 28, 29, 33, 34];
  for (const [i, id] of ids.entries()) {
    if (arms) {
      // Prepare only the drops. Use the same wear path as the inventory.
      const pair = [2 * i, 2 * i + 1].map((u) =>
        arms.create(arms.relicBase[u], 8, 3, () => 0.39, u),
      );
      const equipped = await p.evaluate((items) => {
        const g = getGame();
        for (const j of [6, 0, 1, 2, 3, 4, 5, 7, 8])
          if (g.data.gear[j]) g.unwear(j);
        for (const item of items) {
          g.data.bag.push(item);
          if (!g.equip(g.data.bag.length - 1)) return [];
        }
        return [...g.uniques];
      }, pair);
      assert.deepEqual(
        equipped.sort((a, b) => a - b),
        [2 * i, 2 * i + 1],
      );
    }
    await tap("#book");
    await tap('[data-path="' + i + '"]');
    const setup = await p.evaluate(() => {
      const g = getGame(),
        id = g.data.bar[1];
      return [id, ...g.data.sockets[id]];
    });
    assert.equal(setup[0], id);
    assert.equal(setup.length, 4);
    if (i === 0) {
      await p.screenshot({ path: "evidence/paths.jpg" });
      await tap('[data-record="0"]');
    }
    await tap(".close");
    await p.evaluate(() => stage());
    await tap(".skill:nth-child(2)");
    const step = async (n) =>
      p.evaluate((n) => {
        const g = getGame();
        for (let j = 0; j < n; j++) {
          g.tick(1 / 60, { x: 0.07, z: 0 });
          if (j % 24 === 0 || j === n - 1) {
            g.fx.splice(0).forEach(w.effect);
            w.draw(g, 0.4, 0);
          }
        }
        return { hits, alive: g.hp > 0, left: g.mobs.length };
      }, n);
    await step(48);
    if (id === 33) await tap(".skill:nth-child(2)");
    const result = await step(126);
    console.log(
      i + 1,
      setup.join("/"),
      result.hits.length,
      result.left,
      result.alive,
    );
    if (arms) await p.screenshot({ path: "evidence/pair" + i + ".jpg" });
    assert(result.hits.some((e) => e[0] === id) && result.alive);
  }
  await tap("#book");
  await tap('[data-recall="0"]');
  await tap(".close");
  await p.reload();
  await p.waitForSelector("#hud");
  assert.deepEqual(
    await p.evaluate(() => [
      getGame().data.bar[1],
      ...getGame().data.sockets[12],
      getGame().spirits.length,
    ]),
    [12, 18, 22, 21, 0],
  );
  assert.deepEqual(errors, []);
  console.log("PASS 12 paths, profile restore & reload");
} finally {
  await browser.close();
}
