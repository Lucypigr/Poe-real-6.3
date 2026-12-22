import { it, expect } from "vitest";
import { Game, restore } from "../src/game";
import { Trial } from "../src/perf";
it.each(["barrage", "summon", "cascade"])(
  "60 seconds at full simulation rate with 100 enemies and %s",
  (mode) => {
    const g = new Game(undefined, undefined, 100),
      driver = new Trial(100, true, mode);
    let depth = 0,
      damage = 0,
      shots = 0,
      summons = 0,
      fields = 0,
      broken = false;
    const seen = new Set<number>();
    g.onDamage = (e) => {
      if (e.owner === g) {
        depth = Math.max(depth, e.depth);
        damage += e.amount;
        seen.add(e.skill);
      }
    };
    for (let frame = 0; frame < 3600; frame++) {
      driver.tick(g, 1 / 60);
      shots = Math.max(shots, g.shots.length);
      summons = Math.max(summons, g.spirits.length);
      fields = Math.max(fields, g.fields.length);
      if (
        g.mobs.length !== 100 ||
        !Number.isFinite(g.hp + g.mp + g.clock) ||
        g.mobs.some((m) => !Number.isFinite(m.x + m.z + m.hp))
      )
        broken = true;
      g.fx.length = 0;
    }
    expect(broken).toBe(false);
    expect(Number.isFinite(damage) && damage > 0).toBe(true);
    expect(depth).toBeLessThanOrEqual(1);
    expect(shots).toBeLessThanOrEqual(64);
    expect(summons).toBeLessThanOrEqual(8);
    expect(fields).toBeLessThanOrEqual(128);
    const expected =
      mode === "summon"
        ? [28, 29, 30, 31]
        : mode === "barrage"
          ? [17, 19, 22]
          : [23, 21, 24, 27, 3];
    for (const k of expected) expect(seen.has(k), String(k)).toBe(true);
    expect(restore(JSON.stringify(g.data)).bar).toEqual(g.data.bar);
    console.log({
      mode,
      depth,
      damage,
      shots,
      summons,
      fields,
      casts: driver.skill,
    });
  },
  30000,
);
