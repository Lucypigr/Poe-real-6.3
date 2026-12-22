// Count submitted shadow candidates separately from actual draw calls.
import { page, browser, base, errors } from "./browser.mjs";
import { create, relicBase } from "../src/arsenal.ts";
import assert from "node:assert/strict";
try {
  for (const site of [process.env.REFERENCE, base].filter(Boolean)) {
    const p = await page(true);
    await p.goto(site + "?api=gl&q=1&probe&fixed");
    await p.waitForSelector("#hud", { timeout: 180000 });
    const trace = await p.evaluate(
      (kit) => {
        w.engine.stopRenderLoop();
        const g = getGame(),
          s = w.scene;
        const hero = s.getMeshByName("Oath").parent;
        const pieces = hero.getChildMeshes();
        const statues = s.meshes.filter((m) =>
          /^Clone of (Vestige|Heir|Twin|Left\d)/.test(m.name),
        );
        g.data.level = 10;
        const data = [];
        for (const items of [[], kit, []]) {
          g.data.gear.fill(null);
          g.data.bag = items.slice();
          for (let i = 0; i < items.length; i++)
            if (!g.equip(0, i === 1)) throw Error("equip");
          w.draw(g, 0.016, 0);
          const list = w.shadows
            .getShadowMap()
            .renderList.filter((m) => pieces.includes(m));
          const enabled = pieces.filter((m) => m.isEnabled());
          data.push({
            visible: enabled.map((m) => m.name),
            submitted: list.length,
            unused: list.filter((m) => !m.isEnabled()).length,
            missing: enabled.filter((m) => !list.includes(m)).length,
          });
        }
        return {
          statueParts: statues.length,
          enabledOnStatues: statues.filter((m) => m.isEnabled()).length,
          data,
        };
      },
      [2, 12].map((u) => create(relicBase[u], 10, 3, () => 0.4, u)),
    );
    console.log(
      site === base ? "candidate" : "reference",
      JSON.stringify(trace),
    );
    assert.equal(trace.enabledOnStatues, 0);
    if (site === base) {
      assert.equal(trace.statueParts, 24);
      assert.equal(trace.data[1].visible.includes("Twin12"), true);
      assert.equal(trace.data[1].visible.includes("Heir2"), true);
      assert.deepEqual(trace.data[0], trace.data[2]);
      for (const row of trace.data) {
        assert.equal(row.unused, 0);
        assert.equal(row.missing, 0);
      }
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
