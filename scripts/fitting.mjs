import { browser, page, base, errors } from "./browser.mjs";
import assert from "node:assert/strict";
try {
  const p = await page();
  await p.goto(base + "?api=gl&q=1&probe&fixed");
  await p.waitForSelector("#hud");
  const result = await p.evaluate(async () => {
    w.engine.stopRenderLoop();
    const g = getGame(),
      s = w.scene,
      player = s.getMeshByName("Oath").parent;
    // Static effigies use Babylon default clone names. They must never draw spare weapons.
    const spare = s.meshes.filter((m) => /^Clone of Left[0-9]/.test(m.name));
    if (spare.length !== 24 || spare.some((m) => m.isEnabled(false)))
      throw Error(
        "Unexpected effigy weapons " +
          spare.filter((m) => m.isEnabled(false)).length +
          "/" +
          spare.length,
      );
    g.mobs.forEach((m) => Object.assign(m, { cd: 99, wind: 0 }));
    s.useConstantAnimationDeltaTime = true;
    const parts = player.getChildMeshes(),
      h = parts.find((m) => m.name === "Harness"),
      hand = player
        .getChildTransformNodes()
        .find((m) => m.name === "handslot.r");
    const gear = [],
      wardrobe = [];
    for (let i = 0; i < 3; i++) {
      g.data.gear[0] = { base: i, tier: 0, props: [] };
      for (let j = 1; j < 4; j++)
        g.data.gear[j] = { base: j * 3 + i, tier: 0, props: [] };
      w.draw(g, 0.016, 0);
      wardrobe.push(
        parts
          .filter((m) => m.isEnabled() && m.name.startsWith("Vestige"))
          .map((m) => Number(m.name.slice(7)))
          .sort((a, b) => a - b),
      );
      gear.push(
        parts
          .filter(
            (m) =>
              m.isEnabled() && ["Oath", "Gavel", "Reaper"].includes(m.name),
          )
          .map((m) => m.name),
      );
    }
    const rows = [];
    const xyz = (v, m, j, k) =>
      v[j] * m[k] + v[j + 1] * m[4 + k] + v[j + 2] * m[8 + k] + m[12 + k];
    for (let i = 0; i < 36; i++) {
      if (i === 18) {
        g.a = 0;
        g.cast(0, 0);
      }
      if (i === 31) g.hit = 0.14;
      g.tick(1 / 30);
      w.draw(g, 1 / 30, i < 6 ? 0 : i < 12 ? 0.38 : i < 18 ? 1 : 0);
      const m = h.getWorldMatrix().m,
        v = h.getPositionData(true);
      let sole = 99;
      for (let j = 0; j < v.length; j += 3)
        sole = Math.min(sole, xyz(v, m, j, 1));
      const held = parts.find((m) => m.name === "Reaper");
      const grip = held.getPositionData(true);
      const center = hand.getAbsolutePosition().asArray();
      const mean = (idx, k) =>
        Array.from({ length: 8 }, (_, j) =>
          xyz(grip, held.getWorldMatrix().m, (idx + j) * 3, k),
        ).reduce((a, b) => a + b) / 8;
      const gap = Math.hypot(
        ...center.map(
          (h, k) => h - (0.9 * mean(0, k) + 0.237 * mean(8, k)) / 1.137,
        ),
      );
      rows.push([sole, gap, g.action, g.hit]);
    }
    return {
      gear,
      wardrobe,
      range: [0, 6, 12, 18, 31].map((j, i) => {
        const a = rows.slice(j, [6, 12, 18, 31, 36][i]).map((r) => r[0]);
        return [Math.min(...a), Math.max(...a)];
      }),
      gap: Math.max(...rows.map((r) => r[1])),
    };
  });
  console.log(JSON.stringify(result));
  assert.deepEqual(result.gear, [["Oath"], ["Gavel"], ["Reaper"]]);
  assert.deepEqual(result.wardrobe, [
    [3, 6, 9],
    [4, 7, 10],
    [5, 8, 11],
  ]);
  assert(result.gap < 0.01);
  assert(
    result.range.flat().every((height) => Math.abs(height) < 0.01),
    "flat-ground sole offset exceeds one centimetre",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
