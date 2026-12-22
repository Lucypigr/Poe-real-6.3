import { page, base, browser, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  for (const mode of ["barrage", "summon", "cascade", "treasure"]) {
    const p = await page(true);
    await p.goto(base + "?perf=1&api=gl&scene=" + mode + "&q=1");
    assert.equal(await p.locator("[name=stress]").inputValue(), "100");
    await p.locator("#choose button").tap();
    await p.waitForSelector("output");
    await p.goto(p.url() + "&probe");
    await p.waitForFunction((mode) => {
      if (!window.getGame) return false;
      const g = getGame();
      return (
        g.mobs.length === 100 &&
        {
          barrage: g.shots.length >= 3,
          summon: g.spirits.length === 2,
          cascade: g.fields.length > 0,
          treasure: g.loot.length === 150,
        }[mode]
      );
    }, mode);
    await p.waitForFunction(() =>
      document.querySelector("output")?.textContent.includes("100 隻"),
    );
    console.log(
      mode,
      await p.evaluate(() => {
        const g = getGame();
        return [
          g.mobs.length,
          g.shots.length,
          g.spirits.length,
          g.fields.length,
          g.loot.length,
        ];
      }),
    );
    await p.screenshot({ path: "evidence/" + mode + ".jpg" });
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
