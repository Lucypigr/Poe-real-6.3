import { expect, it } from "vitest";
import { Game, point, restore } from "../src/game";
import { craft, slot } from "../src/arsenal";
it("plays repeated seeded routes with equipment decisions, rescues and reloads", () => {
  let wins = 0,
    equips = 0,
    pickups = 0,
    first = 0,
    forges = 0;
  for (let j = 0; j < 8; j++) {
    let state = 418 + j;
    const rng = () =>
      (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
    let g = new Game();
    for (let round = 0; round < 3; round++) {
      g.random = rng;
      if (round === 2) g.expedition(true);
      for (let t = 0; t < 3600 && g.hp > 0 && !g.won; t++) {
        const near = g.mobs.some(
          (m) => Math.hypot(m.x - g.p.x, m.z - g.p.z) < 2.8,
        );
        if (
          g.action < 0 &&
          g.mobs.some((m) => Math.hypot(m.x - g.p.x, m.z - g.p.z) < 7)
        ) {
          for (const n of [1, 3, 2, ...(near ? [4, 0] : [])])
            if (g.cast(n)) break;
        }
        g.tick(1 / 60, point(0, near ? 0 : 1));
        const it = g.pickup();
        if (it) {
          pickups++;
          const worn = g.data.gear[slot(it.base)];
          if (!worn || worn.tier < it.tier) {
            if (g.equip(g.data.bag.length - 1)) {
              equips++;
              if (!round && !worn && g.data.gear.filter(Boolean).length === 1)
                first++;
            }
          }
        }
      }
      wins += +g.won;
      if (!craft(g.data, 0, undefined, 1, 12, rng)) forges++;
      const raw = JSON.stringify(g.data);
      g = new Game(restore(raw));
      expect(JSON.stringify(g.data)).toBe(raw);
    }
  }
  console.log({ runs: 24, wins, pickups, equips, first, forges });
  expect(first).toBe(8);
  expect(equips).toBeGreaterThan(8);
  expect(forges).toBeGreaterThan(0);
});
