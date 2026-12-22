// Arrange test drops then exercise the actual equipment and rendering code.
import { page, browser, base, errors } from "./browser.mjs";
import {
  create,
  relicBase,
  bases,
  slot,
  typesOf,
  dual,
} from "../src/arsenal.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
try {
  const p = await page(true),
    api = process.env.API ?? "gl";
  p.setDefaultTimeout(160000);
  await p.goto(base + "?probe&fixed&q=1&api=" + api);
  await p.waitForSelector("#hud");
  const piece = (b) => create(b, 10, 2, () => 0.42);
  const relic = (u) => create(relicBase[u], 10, 3, () => 0.31, u);
  await p.evaluate(
    (items) => {
      const g = getGame();
      g.data.level = 10;
      g.mobs.forEach((m) => (m.cd = 999));
      g.loot = items.map((item, j) => ({ x: (j - 2) * 1.5, z: -1, item }));
    },
    [piece(27), relic(0), relic(15), relic(22), piece(57)],
  );
  await p.waitForFunction(
    () => w.scene.getMeshByName("燼柱").thinInstanceCount === 3,
  );
  await p.waitForTimeout(2200);
  await p.screenshot({ path: "evidence/m4-beam-" + api + ".jpg", quality: 95 });
  await p.evaluate(() => w.engine.stopRenderLoop());
  if (api === "gl") {
    for (const [tag, items] of Object.entries({
      ward: [piece(19), relic(1), relic(22), relic(23), piece(42), piece(35)],
      bow: [relic(4), relic(11), piece(38), piece(50), piece(43)],
      duo: [relic(2), piece(22), piece(34), piece(37), relic(3)],
      spell: [piece(31), relic(19), relic(18), piece(37), piece(43)],
    })) {
      const pic = await p.evaluate(
        async ({ tag, items }) => {
          const g = getGame(),
            s = w.scene,
            c = s.activeCamera;
          g.mobs = [];
          g.loot = [];
          g.data.gear.fill(null);
          for (const [j, item] of items.entries()) {
            g.data.bag.push(item);
            if (!g.equip(g.data.bag.length - 1, tag === "duo" && j === 1))
              throw Error("wear " + item.base);
          }
          g.a = 0;
          w.draw(g, 1, 0);
          w.draw(g, 0.02, 0);
          await s.whenReadyAsync();
          const t = c.getTarget().clone();
          t.y += 1;
          c.position.copyFrom(t);
          c.position.x += 1.2;
          c.position.z += 3.5;
          c.position.y += 0.75;
          c.setTarget(t);
          s.render();
          return document
            .querySelector("canvas")
            .toDataURL("image/jpeg", 0.95)
            .split(",")[1];
        },
        { tag, items },
      );
      fs.writeFileSync(
        "evidence/m4-" + tag + ".jpg",
        Buffer.from(pic, "base64"),
      );
    }
  }
  await p.evaluate(
    (items) => {
      const g = getGame();
      g.data.bag = items;
      g.data.materials.fill(100);
      g.save();
    },
    Array.from({ length: 24 }, (_, j) => relic(j)),
  );
  const tap = (s) => p.locator(s).first().tap(),
    cmd = (k) => tap('[data-do="' + k + '"]');
  await tap("#bag");
  await cmd("view0");
  await p.screenshot({
    path: "evidence/m4-legend-" + api + ".jpg",
    quality: 95,
  });
  await cmd("幽燼熔爐");
  const op = async (n) => {
    await p.selectOption("#recipe", String(n));
    await cmd("ask");
    await cmd("accept");
  };
  await op(0);
  await op(1);
  await op(1);
  await op(5);
  const last = () => p.evaluate(() => getGame().data.bag.at(-1));
  const saved = await last();
  await op(2);
  assert.deepEqual((await last()).props[1], saved.props[1]);
  await p.selectOption("#recipe", "4");
  await p.selectOption("#affix", "2");
  await cmd("ask");
  await cmd("accept");
  assert.equal((await last()).ember, 2);
  await p.selectOption("#recipe", "6");
  await p.selectOption("#affix", "2");
  await cmd("ask");
  await cmd("accept");
  assert.equal((await last()).props.length, 2);
  await cmd("行囊");
  await cmd("batch");
  await cmd("batchOK");
  assert.equal(await p.evaluate(() => getGame().data.bag.length), 24);
  await cmd("幽燼熔爐");
  await op(0);
  await p.evaluate(() => (getGame().random = () => 0));
  await op(1);
  await op(3);
  assert.equal((await last()).props[1][2], 4);
  const before = await last();
  await p.selectOption("#recipe", "4");
  await cmd("ask");
  const committed = await p.evaluate(() =>
    localStorage.getItem("rift-oath.m01"),
  );
  const snapshot = await p.evaluate(() => getGame().data);
  const quota = process.env.QUOTA === "1";
  if (quota)
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("No free space", "QuotaExceededError");
      };
    });
  else
    await p.evaluate(() =>
      localStorage.setItem("rift-oath.m01", "another tab"),
    );
  await cmd("accept");
  assert.deepEqual(await last(), before);
  assert.equal(
    await p.evaluate(() => localStorage.getItem("rift-oath.m01")),
    quota ? committed : "another tab",
  );
  assert.deepEqual(await p.evaluate(() => getGame().data), snapshot);
  if (quota) {
    await p.reload();
    await p.waitForSelector("#hud");
    assert.deepEqual(await p.evaluate(() => getGame().data), snapshot);
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    api,
    "beacons, legendary inventory, sealed reroll, calibration, removal, batch, refinement,",
    quota ? "quota rollback and reload" : "stale save rollback",
  );
} finally {
  await browser.close();
}
