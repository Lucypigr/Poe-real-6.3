import { it, expect } from "vitest";
import {
  Game,
  spawn,
  point,
  roll,
  restore,
  map,
  skills,
  types,
} from "../src/game";
function wait(g: Game, s: number) {
  for (let i = 0; i < Math.round(60 * s); i++) g.tick(1 / 60);
}
for (const [id, [name, , cost, , wind]] of skills.slice(0, 12).entries()) {
  it(name + " respects cooldown, windup and impact", () => {
    const g = new Game(),
      m = spawn(3, 0, -1);
    g.mobs = [m];
    m.cd = 5;
    expect(g.cast(id)).toBe(true);
    expect(g.mp).toBe(100 - cost);
    expect(g.cast(id)).toBe(false);
    wait(g, wind - 0.03);
    expect(m.hp).toBe(520);
    wait(g, 0.23);
    expect(m.hp).toBeLessThan(520);
    expect(g.cast(id)).toBe(false);
    if (id === 2) expect(m.slow).toBeGreaterThan(1);
    if (id === 5) {
      expect(g.immune).toBeGreaterThan(0);
      expect(g.p.z).toBeGreaterThan(1);
    }
  });
}
it("rejects invalid targets and resource overdraft", () => {
  const g = new Game();
  g.mp = 0;
  expect(g.cast(1)).toBe(false);
  const m = spawn(0, 0, -4);
  g.mobs = [m];
  g.cast(0, 0);
  wait(g, 0.3);
  expect(m.hp).toBe(48);
});
it("chain visits each target once, cannot jump a gap", () => {
  const g = new Game();
  g.mobs = [-1, 2, 6, 13].map((z) => spawn(3, 0, z));
  g.cast(3);
  wait(g, 0.5);
  expect(g.fx.filter((f) => f.id === 3)).toHaveLength(3);
  expect(g.mobs[3].hp).toBe(520);
});
it("all enemy windups can be escaped", () => {
  types.forEach((_, k) => {
    const g = new Game(),
      m = spawn(k, 0, -2);
    g.mobs = [m];
    wait(g, 0.1);
    expect(m.wind).toBeGreaterThan(0);
    expect(g.hp).toBe(g.max);
    g.p.x = 6;
    wait(g, 1.2);
    expect(g.hp).toBe(g.max);
  });
});
it("king alternates shockwave and fast phase targeted strike", () => {
  const g = new Game(),
    m = spawn(3, 0, -2);
  g.mobs = [m];
  wait(g, 0.1);
  expect(m.radius).toBe(3.9);
  wait(g, 1.2);
  expect(g.hp).toBeLessThan(g.max);
  m.hp = 250;
  m.cd = 0;
  wait(g, 0.1);
  expect(m.radius).toBe(2.1);
  expect(m.wind).toBeLessThan(0.75);
});
it("all bases and affixes reachable, 4 rarities", () => {
  const bases = new Set(),
    mods = new Set(),
    tiers = new Set();
  let x = 77;
  for (let j = 0; j < 5000; j++) {
    const i = roll(
      () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296,
    );
    bases.add(i.base);
    tiers.add(i.tier);
    i.props.slice(1).forEach(([m]) => mods.add(m));
  }
  expect([bases.size, mods.size, tiers.size]).toEqual([12, 20, 4]);
});
it("equips once, swaps without stacking, reloads and rejects corruption", () => {
  const g = new Game();
  g.data.bag = [roll(() => 0), roll(() => 0.1)];
  g.equip(0);
  expect(g.stats[0]).toBe(4);
  g.equip(0);
  expect(g.stats[0]).toBe(6);
  expect(g.data.bag).toHaveLength(1);
  expect(new Game(restore(JSON.stringify(g.data))).stats).toEqual(g.stats);
  for (const s of [
    "{",
    "{}",
    JSON.stringify({ ...g.data, version: 2 }),
    JSON.stringify({ ...g.data, bag: [{}] }),
  ])
    expect(() => restore(s)).toThrow();
});
it("full dungeon, loot, gear, level, boss reward and next circuit", () => {
  const g = new Game();
  for (let i = 0; i < 3600 && !g.won && g.hp; i++) {
    const near = g.mobs.some((m) => Math.hypot(m.x - g.p.x, m.z - g.p.z) < 2.8);
    if (
      g.action < 0 &&
      g.mobs.some((m) => Math.hypot(m.x - g.p.x, m.z - g.p.z) < 7)
    )
      for (const id of [1, 3, 2, ...(near ? [4, 0] : [])])
        if (g.cast(id)) break;
    g.tick(1 / 60, point(0, near ? 0 : 1));
    // Inspect the boss drop before pickup. An incompatible offhand stays in the bag.
    if (g.won) break;
    if (g.pickup()) g.equip(g.data.bag.length - 1);
  }
  expect(g.won).toBe(true);
  expect(g.data.level).toBeGreaterThan(1);
  expect(
    g.loot.some((l) => l.item.tier === 3) ||
      g.data.gear.some((it) => it?.tier === 3),
  ).toBe(true);
  const prize = g.loot.find((l) => (l.item.unique ?? -1) >= 18)!.item;
  expect(prize.tier).toBe(3);
  if (g.pickup()) g.equip(g.data.bag.length - 1);
  expect(
    [...g.data.bag, ...g.data.gear, ...g.loot.map((l) => l.item)].filter(
      (i) => i === prize,
    ),
  ).toHaveLength(1);
  const next = new Game(restore(JSON.stringify(g.data)));
  expect(next.mobs.length).toBe(9);
  expect(next.data.wins).toBe(1);
  expect(next.hp).toBe(next.max);
});
it("death halts casts and retry keeps progress", () => {
  const g = new Game();
  g.hp = 1;
  g.mobs = [spawn(1, 0, -2)];
  wait(g, 1);
  expect(g.hp).toBe(0);
  expect(g.cast(0)).toBe(false);
  expect(new Game(g.data).hp).toBe(140);
});
it("no wall tunneling", () => {
  const g = new Game();
  g.p = point(6, 7.9);
  g.cast(5, 0);
  wait(g, 0.45);
  expect(g.p.z).toBeLessThanOrEqual(8);
  expect(map.width(g.p.z)).toBeGreaterThanOrEqual(g.p.x);
});
it("sustains one simulated hour of enemy steering and repeated casts without invalid state", () => {
  const g = new Game();
  let deaths = 0;
  for (let i = 0; i < 3600 * 30; i++) {
    if (!g.hp) {
      g.hp = g.max;
      deaths++;
    }
    if (deaths && i % 41 === 0) g.cast((i / 41) % 6);
    if (i % 180 === 0)
      g.mobs = Array.from({ length: 20 }, (_, j) =>
        spawn(j % 4, (j % 5) - 2, Math.floor(j / 5)),
      );
    g.tick(
      1 / 30,
      deaths ? point(Math.sin(i / 27), Math.cos(i / 27)) : point(),
    );
    g.fx.length = 0;
    g.loot.length = 0;
    if (i % 300 === 0) {
      expect(g.hp).toBeGreaterThanOrEqual(0);
      expect(g.mp).toBeLessThanOrEqual(g.mana);
      expect(g.shots.length).toBeLessThan(4);
      expect(g.mobs.every((m) => Number.isFinite(m.x + m.z + m.hp))).toBe(true);
    }
  }
  expect(deaths).toBeGreaterThan(0);
});
