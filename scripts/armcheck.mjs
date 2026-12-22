import { browser, page, base, errors } from "./browser.mjs";
import { create, relicBase, dual, bases, two } from "../src/arsenal.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
const dest = "evidence/poses";
fs.mkdirSync(dest, { recursive: true });
try {
  const p = await page();
  p.setDefaultTimeout(180000);
  await p.setViewportSize({ width: 540, height: 364 });
  await p.goto(base + "?probe&fixed&api=gl&q=0");
  await p.waitForSelector("#hud");
  await p.evaluate(() => {
    w.engine.stopRenderLoop();
    const s = w.scene,
      c = s.activeCamera,
      g = getGame();
    window.enemy = g.mobs[0];
    c.maxZ = 8.2;
    // Dedicated fitting camera, keeping the full skeleton and gameplay clock.
    w.engine.setHardwareScalingLevel(1);

    g.data.level = 10;
    g.random = () => 0.49;
    g.p = { x: 0, z: -3 };
    const skillSide = () =>
      window.fight
        ? 4.2
        : window.longWeapon
          ? 3.75
          : window.reverse
            ? -1.25
            : 1.25;
    s.beforeRender = () => {
      const t = c.position.clone().set(0, window.longWeapon ? 1.7 : 1.24, -3);
      c.position.set(
        skillSide(),
        1.88,
        window.fight ? -0.9 : window.reverse ? -6.7 : 0.7,
      );
      c.setTarget(t);
    };
    window.testFrame = (item, left, skill) => {
      window.fight = skill >= 0;
      window.longWeapon = item.base >= 25 && item.base <= 30;
      window.frames = [];
      g.data.gear.fill(null);
      g.data.bag = [item];
      if (!g.equip(0)) throw Error("main");
      if (left) {
        g.data.bag.push(left);
        if (!g.equip(0, true)) throw Error("left");
      }
      g.a = 0;
      g.cd.fill(0);
      g.mp = g.mana;
      g.hp = g.max;
      g.action = -1;
      g.hit = 0;
      g.fx.length = 0;
      g.mobs =
        skill < 0
          ? []
          : [
              {
                ...enemy,
                hp: 9000,
                x: 0,
                z: -1.45,
                cd: 99,
                wind: 0,
                freeze: 99,
              },
            ];
      g.shots.length =
        g.pending.length =
        g.fields.length =
        g.spirits.length =
          0;
      if (skill >= 0 && !g.cast(skill)) throw Error("cast");
      let hit = 0,
        miss = 0,
        damage = 0;
      g.onDamage = () => damage++;
      const rows = [];
      for (let f of skill < 0 ? [0] : [0, 0.5, 1, 1.5, 2]) {
        const t =
          skill < 0
            ? 0
            : f <= 1
              ? g.current.wind * f
              : g.current.wind + (g.duration - g.current.wind) * (f - 1) * 0.91;
        while (skill >= 0 && g.elapsed < t - 1e-6 && g.action >= 0) {
          g.tick(Math.min(t - g.elapsed + 0.00001, 1 / 60));
          for (const fx of g.fx.splice(0)) {
            if (fx.id === 8) {
              hit++;
              miss = Math.max(
                miss,
                Math.hypot(fx.p.x - g.mobs[0].x, fx.p.z - g.mobs[0].z),
              );
            }
            w.effect(fx);
          }
        }
        w.draw(g, f === 0 ? 2.6 : 0.045, 0);
        window.frames.push(
          document
            .querySelector("canvas")
            .toDataURL("image/jpeg", 0.94)
            .split(",")[1],
        );
        const player = s.getMeshByName("Oath").parent;
        const joint = (name) =>
          player
            .getChildTransformNodes()
            .find((n) => n.name === name)
            .computeWorldMatrix(true)
            .getTranslation()
            .asArray();
        const names = player
          .getChildMeshes()
          .filter((m) => m.isEnabled())
          .map((m) => m.name);
        const b = item.base;
        const expected = item.unique == null ? [] : ["Heir" + item.unique];
        if (names.filter((n) => /^Heir/.test(n)).length !== expected.length)
          throw Error("stale relic");
        for (const tag of expected)
          if (!names.includes(tag)) throw Error("missing " + tag);
        if (skill < 0) continue;
        const chest = joint("chest"),
          head = joint("head");
        const distance = (v, w) => Math.hypot(...v.map((x, j) => x - w[j]));
        function grip(mesh, side) {
          const held = s.getMeshByName(mesh),
            m = held.computeWorldMatrix(true).m,
            v = held.getPositionData(true);
          const xyz = (j) =>
            [0, 1, 2].map(
              (k) =>
                v[j] * m[k] +
                v[j + 1] * m[k + 4] +
                v[j + 2] * m[k + 8] +
                m[k + 12],
            );
          const mean = (j) =>
            [0, 1, 2].map(
              (k) =>
                Array.from(
                  { length: 10 },
                  (_, i) => xyz((j + i) * 3)[k],
                ).reduce((x, y) => x + y) / 10,
            );
          const a = mean(0),
            z = mean(10),
            d = distance(a, z);
          const start =
            b >= 28 && b <= 30 ? -0.85 : b >= 14 && b <= 16 ? -0.31 : -0.205;
          const contact = (t) =>
            a.map(
              (x, k) =>
                x + ((z[k] - x) * (t - start) * Math.abs(player.scaling.x)) / d,
            );
          let torso = 99,
            skull = 99;
          for (let k = 0; k <= 32; k++) {
            const pt = a.map((x, j) => x + ((z[j] - x) * k) / 32);
            torso = Math.min(torso, distance(pt, chest));
            skull = Math.min(
              skull,
              distance(pt, [head[0], head[1] + 0.12, head[2]]),
            );
          }
          for (let j = 60; j < v.length; j += 3) {
            const pt = xyz(j);
            torso = Math.min(torso, distance(pt, chest));
            skull = Math.min(
              skull,
              distance(pt, [head[0], head[1] + 0.12, head[2]]),
            );
          }
          return {
            gap: distance(contact(0), joint("handslot." + side)),
            support:
              b >= 25 && b <= 27
                ? distance(mean(0), joint("handslot.l"))
                : distance(contact(-0.218), joint("handslot.l")),
            torso,
            skull,
          };
        }
        const r = grip("Vestige" + b, "r");
        if (b >= 25 && b <= 27) {
          const mesh = s.getMeshByName("Vestige" + b),
            v = mesh.getPositionData(true),
            m = mesh.computeWorldMatrix(true).m;
          const j = v.length - 30;
          r.support = distance(
            [0, 1, 2].map(
              (k) =>
                Array.from(
                  { length: 10 },
                  (_, i) =>
                    v[j + i * 3] * m[k] +
                    v[j + i * 3 + 1] * m[k + 4] +
                    v[j + i * 3 + 2] * m[k + 8] +
                    m[k + 12],
                ).reduce((x, y) => x + y) / 10,
            ),
            joint("handslot.l"),
          );
        }
        if (left) {
          const l = grip("Left" + b, "l");
          r.gap = Math.max(l.gap, r.gap);
          r.torso = Math.min(l.torso, r.torso);
          r.skull = Math.min(l.skull, r.skull);
        }
        rows.push({ ...r, hit, damage, miss });
      }
      return rows;
    };
  });
  const item = (b, u) => create(b, 10, u == null ? 2 : 3, () => 0.36, u);
  const shots = async (name) => {
    const frames = await p.evaluate(() => window.frames);
    const data = frames[2] ?? frames[0];
    if (frames.length > 1)
      frames.forEach((pic, k) =>
        fs.writeFileSync(
          dest + "/" + name + "-" + k + ".jpg",
          Buffer.from(pic, "base64"),
        ),
      );
    fs.writeFileSync(dest + "/" + name + ".jpg", Buffer.from(data, "base64"));
  };
  const result = [];
  for (const b of process.env.SAMPLE
    ? [14, 25, 28, 12, 19]
    : Array.from({ length: 22 }, (_, i) => i + 12)) {
    for (const skill of [0, 1]) {
      const rows = await p.evaluate(
        ([i, l, k]) => testFrame(i, l, k),
        [item(b), dual(b) ? item(b) : null, skill],
      );
      const max = (k) => Math.max(...rows.map((r) => r[k])),
        min = (k) => Math.min(...rows.map((r) => r[k]));
      const row = [
        b,
        bases[b],
        skill,
        max("gap"),
        two(b) ? max("support") : null,
        min("torso"),
        min("skull"),
        max("hit"),
        max("damage"),
        max("miss"),
        rows.findIndex((r) => r.hit),
      ];
      console.log(JSON.stringify(row));
      result.push(row);
      await shots(b + "-" + skill);
    }
  }
  for (let u = 0; u < (process.env.SAMPLE ? 0 : 24); u++) {
    await p.evaluate(
      ([i, u, plain]) => {
        window.reverse = [1, 5, 11, 17, 19, 20].includes(u);
        testFrame(plain, null, -1);
        testFrame(i, null, -1);
      },
      [item(relicBase[u], u), u, item(relicBase[u])],
    );
    await shots("legend" + u);
  }
  fs.writeFileSync(dest + "/joints.json", JSON.stringify(result, null, 2));
  assert.deepEqual(errors, []);
  for (const r of result)
    assert(
      r[3] < 0.01 &&
        (r[4] == null || r[4] < 0.015) &&
        r[5] > 0.24 &&
        r[6] > 0.19 &&
        r[7] === r[8] &&
        r[7] > 0 &&
        r[9] < 0.001 &&
        r[10] === 2,
      JSON.stringify(r),
    );
} finally {
  await browser.close();
}
