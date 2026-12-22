import { it, expect } from "vitest";
import { Game, spawn, fresh, restore } from "../src/game";
import { create, relicBase, relics, slot, mods, bases } from "../src/arsenal";
import { crest } from "../src/insignia";

it("61 bases, 100 stats and 24 separate legendary engravings", () => {
  expect([bases.length, mods.length, relics.length]).toEqual([61, 100, 24]);
  const art = relicBase.map((b, u) =>
    crest(create(b, 10, 3, () => 0.4, u)).replace(/arm\d+/g, "arm"),
  );
  expect(new Set(art).size).toBe(24);
});
function trial(u: number, active: boolean) {
  const g = new Game({ ...fresh(), level: 10 });
  g.random = () => (u === 2 ? 0 : 0.55);
  const item = create(relicBase[u], 8, 3, () => 0.4, u);
  g.data.bag.push(item);
  expect(g.equip(0)).toBe(true);
  expect(g.uniques.has(u)).toBe(true);
  if (!active) g.uniques.clear(); // control retains base, stats and rolls
  g.hp = g.max;
  g.mp = g.mana;
  const a = spawn(0, 0, -1.6),
    b = spawn(0, 0.55, -0.8),
    d = spawn(0, -0.52, -0.8);
  g.mobs = [a, b, d];
  for (const m of g.mobs) {
    m.hp = 50000;
    m.cd = 100;
  }
  const hits: number[] = [];
  g.onDamage = (e) => {
    expect(e.depth).toBeLessThanOrEqual(1);
    hits.push(e.amount);
  };
  let children = 0,
    back = 0;
  function run(n: number) {
    for (let i = 0; i < n; i++) {
      g.tick(1 / 60);
      children = Math.max(children, g.shots.filter((x) => x.fork).length);
      back += Number(g.shots.some((x) => x.back));
      expect(g.shots.length).toBeLessThanOrEqual(64);
    }
  }
  function cast(id: number, n = 90) {
    expect(g.cast(id)).toBe(true);
    run(n);
  }
  if (u === 0) {
    d.z = 2.9;
    d.x = 0;
    d.freeze = 3;
    cast(12);
  }
  if (u === 1) cast(6, 39);
  if (u === 2) cast(17);
  if (u === 3) {
    cast(15, 90);
    cast(0);
  }
  if (u === 4 || u === 5) cast(7);
  if (u === 6 || u === 7) cast(3);
  if (u === 8) {
    a.slow = b.slow = d.slow = 2;
    cast(2);
  }
  if (u === 9) cast(2);
  if (u === 10) cast(1, 120);
  if (u === 11) {
    g.data.sockets[1] = [8];
    a.hp = 2;
    cast(1);
  }
  if (u === 12) cast(17, 150);
  if (u === 13) {
    g.data.sockets[0] = [25];
    a.hp = 48;
    cast(0, 166);
  }
  if (u === 14) {
    g.data.sockets[0] = [43];
    g.data.sockets[1] = [43];
    cast(1);
  }
  if (u === 15) {
    g.data.sockets[0] = [10];
    cast(0);
  }
  if (u === 16) {
    cast(28, 90);
    cast(0);
  }
  if (u === 17) {
    cast(28, 90);
    g.spirits[0].hp = 0;
    run(5);
  }
  if (u === 18) cast(29, 180);
  if (u === 19) {
    cast(29);
    g["hurt"](a, g.p, 3, 40);
  }
  if (u === 20) {
    cast(33, 60);
    cast(33);
  }
  if (u === 21) cast(33, 130);
  if (u >= 22) {
    cast(34, 30);
    g["hurt"](a, g.p, 3, 30);
  }
  expect(hits.length).toBeLessThan(200);
  return {
    hits,
    children,
    back,
    hp: g.hp,
    shield: g.shield,
    slow: a.slow,
    immune: g.immune,
  };
}
relics.forEach((name, u) =>
  it(name + " changes a real encounter with identical stat rolls", () => {
    expect(trial(u, true)).not.toEqual(trial(u, false));
  }),
);
it("each pair can be worn simultaneously and reloaded", () => {
  for (let path = 0; path < 12; path++) {
    const g = new Game({ ...fresh(), level: 8 });
    for (const u of [path * 2, path * 2 + 1]) {
      g.data.bag.push(create(relicBase[u], 8, 3, () => 0.32, u));
      expect(g.equip(0)).toBe(true);
    }
    expect(g.uniques.size).toBe(2);
    const reloaded = new Game(restore(JSON.stringify(g.data)));
    expect(reloaded.uniques).toEqual(g.uniques);
  }
});
