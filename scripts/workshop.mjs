import { browser, page, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  p.setDefaultTimeout(100000);
  await p.setViewportSize({ width: 874, height: 348 });
  await p.goto(base + "?api=gl&probe&fixed&q=0");
  await p.waitForSelector("#hud");
  const tap = (s) => p.locator(s).first().tap(),
    cmd = (k) => tap('[data-do="' + k + '"]');
  const snap = (k) =>
    p.screenshot({ path: "evidence/m4-" + k + ".jpg", quality: 94 });
  const read = () => p.evaluate(() => getGame().data);
  // Only arrange the encounter. Use the normal controls for every cast and pickup.
  await p.evaluate(() => {
    const g = getGame();
    g.random = () => 0.43;
    g.mobs
      .slice(0, 3)
      .forEach((m, i) =>
        Object.assign(m, { x: i * 0.42, z: -1.8, hp: 80, cd: 10 }),
      );
  });
  await tap(".skill:nth-child(2)");
  await p.waitForFunction(
    () => getGame().action < 0 && getGame().mobs[0].hp < 48,
  );
  await tap(".skill:nth-child(5)");
  await p.waitForSelector("#take", { state: "visible" });
  await snap("loot");
  for (let i = 0; i < 3; i++) await tap("#take");
  assert.equal((await read()).bag.length, 3);
  await tap("#bag");
  await cmd("view0");
  await snap("compare");
  await cmd("wear");
  assert((await read()).gear.some(Boolean));
  await cmd("view0");
  await cmd("forge");
  const set = async (n) => p.selectOption("#recipe", String(n));
  await set(7);
  await cmd("ask");
  await cmd("cancel");
  assert.equal((await read()).bag.length, 2);
  await cmd("ask");
  await cmd("accept");
  assert.equal((await read()).bag.length, 1);
  await set(0);
  await p.selectOption("#blank", "19");
  await cmd("ask");
  await snap("forge");
  await cmd("accept");
  assert.equal((await read()).bag.at(-1).base, 19);
  await cmd("ask");
  await cmd("accept");
  assert.equal((await read()).bag.at(-1).props.length, 2);
  await cmd("行囊");
  await cmd("view1");
  await cmd("lock");
  await cmd("move");
  await cmd("倉庫");
  await cmd("view0");
  await snap("vault");
  await cmd("move");
  await cmd("篩選");
  await p.selectOption("#path", "2");
  await snap("filter");
  await cmd("行囊");
  await tap('[data-item="1"]');
  await tap(".close");
  const saved = await read();
  assert.equal(saved.gear[0].base, 19);
  assert(saved.gear[0].lock);
  await p.reload();
  await p.waitForSelector("#hud");
  assert.deepEqual(await read(), saved);
  await p.evaluate(() => {
    const g = getGame();
    Object.assign(g.mobs[0], { x: 0, z: -1.85, cd: 10 });
  });
  await tap(".skill");
  await p.waitForFunction(() => getGame().mobs[0].hp < 48);
  await snap("hammer");
  assert.deepEqual(errors, []);
  console.log(
    "PASS 3 kills, pickup, comparison, equip, cancel, dismantle, forge, etch, lock, vault roundtrip, filter, reload, attack",
  );
} finally {
  await browser.close();
}
