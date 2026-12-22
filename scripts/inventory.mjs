import { page, browser, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page(true);
  await p.setViewportSize({ width: 874, height: 348 });
  await p.addInitScript(() => {
    const item = (base) => ({
      base,
      tier: 3,
      props: [
        [0, 11],
        [5, 7],
        [14, 6],
        [18, 5],
      ],
    });
    if (!localStorage.getItem("rift-oath.m01"))
      localStorage.setItem(
        "rift-oath.m01",
        JSON.stringify({
          version: 1,
          level: 5,
          wins: 2,
          xp: 4,
          gear: [0, 3, 6, 9].map(item),
          bag: Array.from({ length: 32 }, (_, i) => item(i % 12)),
        }),
      );
  });
  await p.goto(base + "?api=gl&q=0&probe");
  await p.waitForSelector("#hud");
  for (let i = 0; i < 2; i++) await p.touchscreen.tap(400, 160);
  await p.locator("#bag").tap();
  await p.waitForSelector("dialog[open]");
  await p.screenshot({ path: "evidence/bag.jpg" });
  const first = await p.locator("[data-item]").first().boundingBox();
  assert(
    first && first.y >= 0 && first.y + first.height <= 348,
    "first item below fold",
  );
  assert.equal(await p.evaluate(() => visualViewport.scale), 1);
  const stocks = p.locator(".stock");
  assert.equal(await stocks.count(), 2);
  assert.equal(await p.locator("[data-item]").count(), 32);
  const c = await p.context().newCDPSession(p);
  const swipe = async (i) => {
    const list = stocks.nth(i),
      rect = await list.boundingBox();
    const x = rect.x + rect.width * 0.55,
      y = rect.y + rect.height - 16;
    const drag = (type, dy) =>
      c.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y: y - dy, id: 1 }],
      });
    await drag("touchStart", 0);
    for (let j = 1; j <= 8; j++)
      await drag("touchMove", (j * (rect.height - 32)) / 8);
    await drag("touchEnd", 0);
    await p.waitForFunction(
      (i) => document.querySelectorAll(".stock")[i].scrollTop > 0,
      i,
      { timeout: 3000 },
    );
  };
  await swipe(1);
  assert.equal(await stocks.first().evaluate((e) => e.scrollTop), 0);
  await swipe(0);
  for (const size of [
    [667, 320],
    [568, 280],
    [874, 348],
  ]) {
    await p.setViewportSize({ width: size[0], height: size[1] });
    await p.evaluate(() =>
      document
        .querySelectorAll(".stock")
        .forEach((n) => (n.scrollTop = n.scrollHeight)),
    );
    const bounds = await p.evaluate(() =>
      Array.from(document.querySelectorAll(".stock"), (n) => {
        const a = n.getBoundingClientRect(),
          last = n.lastElementChild.getBoundingClientRect();
        return [
          n.scrollWidth <= n.clientWidth,
          last.bottom <= a.bottom + 1,
          last.top >= a.top - 1,
          a.bottom <= innerHeight,
        ];
      }),
    );
    assert(bounds.flat().every(Boolean), JSON.stringify({ size, bounds }));
  }
  await p.screenshot({ path: "evidence/bag-end.jpg" });
  await p.locator("[data-item]").last().tap();
  assert.equal(await p.evaluate(() => getGame().data.gear[2].base), 7);
  assert(await stocks.last().evaluate((n) => n.scrollTop > 0));
  await p.locator(".close").tap();
  assert.deepEqual(
    await p.evaluate(() => [visualViewport.scale, scrollX, scrollY]),
    [1, 0, 0],
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS 32 items, touch scroll, last item equipped, retained position, close, viewport",
  );
} finally {
  await browser.close();
}
