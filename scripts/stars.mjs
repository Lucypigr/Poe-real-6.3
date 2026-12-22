import { browser, page, errors, base } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  await p.addInitScript(() => {
    if (!localStorage.getItem("rift-oath.m01"))
      localStorage.setItem(
        "rift-oath.m01",
        JSON.stringify({
          version: 1,
          level: 16,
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
  const act = (cmd) => tap('[data-do="' + cmd + '"]');
  await p.evaluate(() => {
    getGame().data.materials[0] = 500;
  });
  await tap("#stars");
  const c = await p.context().newCDPSession(p);
  const touch = (type, ...touchPoints) =>
    c.send("Input.dispatchTouchEvent", { type, touchPoints });
  const r = await p.locator("#atlas").boundingBox();
  const a = { id: 1, x: r.x + r.width / 2 - 36, y: r.y + r.height / 2 },
    b = { ...a, id: 2, x: a.x + 72 };
  const transform = () => p.locator("#pan").getAttribute("transform");
  const initial = await transform();
  await touch("touchStart", a);
  a.y -= 20;
  await touch("touchMove", a);
  await touch("touchEnd");
  assert.notEqual(initial, await transform());
  await act("home");
  await touch("touchStart", a);
  await touch("touchStart", a, b);
  b.x += 86;
  await touch("touchMove", a, b);
  await touch("touchEnd");
  assert.notEqual(initial, await transform());
  assert.equal(await p.evaluate(() => visualViewport.scale), 1);
  await p.fill("#sky input", "山脈崩解");
  await act("go26");
  assert(await p.locator('[data-do="flip"]').isDisabled());
  await p.fill("#sky input", "");
  await act("home");
  await act("focus");
  await tap('[data-id="2"]');
  await act("flip");
  await act("apply");
  await act("cancel");
  assert.equal(await p.evaluate(() => getGame().data.stars.ids.length), 0);
  await act("undo");
  console.log("PASS pinch, pan, search, tap, isolated node, cancel");
  const ids = [12, 17, 19, 33, 21, 22, 23, 24, 28, 29, 25, 34];
  for (const [i, id] of ids.entries()) {
    if (i) await tap("#stars");
    await tap("header [data-do=guide]");
    await p.selectOption("#profession", String(i));
    await act("preset0");
    await act("apply");
    await act("yes");
    assert.deepEqual(
      await p.evaluate(
        (i) => [getGame().cores.has(i), getGame().data.stars.job],
        i,
      ),
      [true, i],
    );
    if (i === 0) {
      await act("home");
      await p.screenshot({ path: "evidence/stars.jpg" });
      await p.fill("#sky input", "山脈崩解");
      await act("go26");
      await p.screenshot({ path: "evidence/node.jpg" });
    }
    if (i === 4) await p.screenshot({ path: "evidence/specialty.jpg" });
    if (i < 5) {
      await act("log");
      await act("store" + i);
      await act("yes");
    }
    await tap(".close");
    await tap("#book");
    await tap(
      '[data-path="' + [0, 1, 2, 10, 3, 4, 5, 6, 8, 9, 7, 11][i] + '"]',
    );
    await tap(".close");
    await p.evaluate(() => stage());
    await tap(".skill:nth-child(2)");
    const step = (n) =>
      p.evaluate((n) => {
        const g = getGame();
        for (let k = 0; k < n; k++) g.tick(1 / 60);
        g.fx.splice(0).forEach(w.effect);
        w.draw(g, 0.16, 0);
        return hits;
      }, n);
    await step(48);
    if (i === 0) await p.screenshot({ path: "evidence/quake.jpg" });
    if (id === 33) await tap(".skill:nth-child(2)");
    const rows = await step(126);
    console.log("JOB", i, id, rows.length);
    assert(rows.some((e) => e[0] === id));
  }
  await p.reload();
  await p.waitForSelector("#hud");
  assert.deepEqual(
    await p.evaluate(() => [
      getGame().data.stars.job,
      ...getGame().data.stars.plans.map((q) => q.job),
    ]),
    [11, 0, 1, 2, 3, 4],
  );
  assert.deepEqual(errors, []);
  console.log("PASS 12 specializations, 5 plans and reload");
} finally {
  await browser.close();
}
