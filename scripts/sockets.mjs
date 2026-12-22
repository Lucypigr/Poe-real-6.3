import { browser, page, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  await p.addInitScript(() =>
    localStorage.setItem(
      "rift-oath.m01",
      JSON.stringify({
        version: 1,
        level: 5,
        xp: 3,
        wins: 1,
        gear: [null, null, null, null],
        bag: [],
      }),
    ),
  );
  await p.goto(base + "?api=gpu&q=0&probe");
  await p.waitForSelector("#hud");
  await p.evaluate(() => w.engine.stopRenderLoop());
  const tap = (s) => p.locator(s).tap();
  for (const level of [5, 7]) {
    await p.evaluate((l) => (getGame().data.level = l), level);
    await tap("#book");
    await tap('[data-spell="7"]');
    const n = level === 5 ? 2 : 3;
    assert.equal(await p.locator("[data-socket]").count(), n);
    const state = () => p.evaluate(() => getGame().data.sockets[7]);
    await tap('[data-rune="0"]');
    await tap('[data-rune="1"]');
    if (n === 3) await tap('[data-rune="14"]');
    const rest = n === 3 ? [1, 14] : [1];
    await tap('[data-socket="0"]');
    await tap('[data-rune="2"]');
    assert.deepEqual(await state(), [2, ...rest]);
    await tap('[data-remove="0"]');
    assert.deepEqual(await state(), rest);
    for (const _ of rest) await tap('[data-remove="0"]');
    assert.deepEqual(await state(), []);
    await tap(".close");
    console.log("PASS", level, n, "slots, fill, replace, remove");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
