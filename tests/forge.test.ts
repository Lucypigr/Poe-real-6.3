import { it, expect } from "vitest";
import { Game, restore, fresh, spawn } from "../src/game";
import {
  create,
  craft,
  validItem,
  moveItem,
  scrap,
  drop,
  wear,
  reward,
  visible,
  range,
  legal,
  typesOf,
  bases,
  mods,
  relics,
  relicBase,
  quarry,
  slot,
  need,
  actions,
  materials,
} from "../src/arsenal";
function seed(x = 401) {
  return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296;
}
it("sword, chest, legendary and all forge operations survive reload", () => {
  const d = fresh(),
    rng = seed();
  d.level = 10;
  d.materials.fill(50);
  const blade = create(12, 10, 0, rng),
    coat = create(5, 10, 2, rng),
    king = drop(rng, 10, 3);
  d.bag.push(blade, coat, king);
  expect(king.unique).toBeGreaterThanOrEqual(18);
  expect(wear(d, 1)).toBe(true);
  expect(wear(d, 0)).toBe(true);
  expect(craft(d, 0, undefined, 1, 19, rng)).toBe("");
  const i = d.bag.at(-1)!;
  for (const op of [1, 1, 5, 2, 4, 6]) {
    const locked = i.seal ? i.props[i.seal] : null;
    expect(craft(d, op, i, i.seal ? 2 : 1, 0, rng)).toBe("");
    if (locked) expect(i.props[1]).toEqual(locked);
  }
  expect(craft(d, 7, i, 1, 0, rng)).toBe("");
  expect(craft(d, 7, i, 1, 0, rng)).not.toBe("");
  const fine = create(17, 9, 0, rng);
  d.bag.push(fine);
  craft(d, 1, fine, 1, 0, () => 0);
  expect(craft(d, 3, fine, 1, 0, rng)).toBe("");
  expect(fine.props[1][2]).toBe(4);
  expect(moveItem(d, fine)).toBe(true);
  expect(restore(JSON.stringify(d))).toEqual(d);
});
it("migrates old four-slot saves and preserves every original roll", () => {
  const item = {
    base: 0,
    tier: 1,
    props: [
      [0, 8],
      [4, 3],
    ],
  };
  const raw = {
    version: 1,
    bag: [item],
    level: 1,
    xp: 0,
    gear: [item, null, null, null],
    wins: 0,
  };
  const d = restore(JSON.stringify(raw));
  expect(d.gear).toHaveLength(9);
  expect(d.gear[0]).toEqual(item);
  expect(d.materials).toEqual(Array(8).fill(0));
  expect(d.bag).toEqual(raw.bag);
  expect(restore(JSON.stringify(d))).toEqual(d);
  expect(() =>
    restore(JSON.stringify({ ...d, materials: [-1, ...d.materials.slice(1)] })),
  ).toThrow();
  expect(() => restore(JSON.stringify({ ...d, gear: [null] }))).toThrow();
});
it("dual wield, two-handed displacement and full pack are atomic", () => {
  const d = fresh(),
    rng = seed();
  d.level = 10;
  d.bag = [0, 22, 26].map((k) => create(k, 9, 1, rng));
  const g = new Game(d);
  expect(g.equip(0)).toBe(true);
  expect(g.equip(0, true)).toBe(true);
  expect(d.gear[6]?.base).toBe(22);
  while (d.bag.length < 64) d.bag.push(create(0, 9, 0, rng));
  const saved = JSON.stringify(d);
  expect(g.equip(0)).toBe(false);
  g.loot.push({ ...g.p, item: create(0, 9, 0, rng) });
  expect(g.pickup()).toBeUndefined();
  expect(g.loot).toHaveLength(1);
  expect(JSON.stringify(d)).toBe(saved);
  moveItem(d, d.bag[1]);
  expect(g.equip(0)).toBe(true);
  expect(d.gear[6]).toBeNull();
  expect(d.bag).toHaveLength(64);
  expect(g.equip(63, true)).toBe(false);
  expect(restore(JSON.stringify(d))).toEqual(d);
});
it("protects locked gear, unchanged quotes, cancellation, duplicates and exhausted ember", () => {
  const d = fresh(),
    rng = seed();
  d.level = 10;
  const i = create(4, 10, 2, rng);
  d.bag.push(i);
  const raw = JSON.stringify(d);
  expect(craft(d, 1, i, 1, 4, rng)).toBeTruthy();
  expect(JSON.stringify(d)).toBe(raw);
  d.materials.fill(40);
  const loaded = JSON.stringify(d);
  expect(craft(d, 1, i, 1, 4, rng, true)).toBe("");
  expect(JSON.stringify(d)).toBe(loaded);
  expect(scrap(d, [i, i])).toBe(false);
  i.lock = true;
  expect(scrap(d, [i])).toBe(false);
  expect(craft(d, 4, i, 1, 4, rng)).toBeTruthy();
  i.lock = false;
  const t = i.props[1][2];
  for (let n = 0; n < 10; n++) expect(craft(d, 4, i, 1, 4, rng)).toBe("");
  expect(i.props[1][2]).toBe(t);
  expect(i.ember).toBe(0);
  expect(craft(d, 1, i, 1, 4, rng)).toBeTruthy();
  expect(wear(d, 0)).toBe(true);
  expect(scrap(d, [i])).toBe(false);
  expect(restore(JSON.stringify(d))).toEqual(d);
});
it("T1 is drop-only and invalid random stats are rejected", () => {
  const rng = seed(),
    d = fresh();
  d.level = 10;
  d.materials.fill(50);
  const i = create(23, 10, 0, rng);
  d.bag.push(i);
  craft(d, 1, i, 1, 0, () => 0.99999);
  expect(i.props[1][2]).toBe(2);
  expect(craft(d, 3, i, 1, 0, rng)).toBeTruthy();
  const high = create(23, 10, 1, () => 0.999999);
  expect(high.props[1][2]).toBe(1);
  expect(validItem(high)).toBe(true);
  high.props[1][1] = 1e9;
  expect(validItem(high)).toBe(false);
  const dupe = create(23, 10, 2, rng);
  dupe.props[2] = dupe.props[1];
  expect(validItem(dupe)).toBe(false);
});
it("filters never delete ground items, protect legendary items and restore after load", () => {
  const g = new Game(),
    rng = seed(),
    d = g.data;
  const it = create(1, 1, 1, rng),
    u = drop(rng, 1, 3);
  d.filter.mod = 99;
  g.loot.push({ ...g.p, item: it }, { ...g.p, item: u });
  expect(g.pickup()).toBe(u);
  expect(g.pickup()).toBeUndefined();
  expect(g.loot[0].item).toBe(it);
  expect(restore(JSON.stringify(d)).filter).toEqual(d.filter);
  d.filter.mod = -1;
  expect(g.pickup()).toBe(it);
});
it("weapon techniques require the matching family and leave core casts accessible", () => {
  const g = new Game({ ...fresh(), level: 10 });
  const equip = (id: number) => {
    g.data.gear[0] = create(id, 10, 0, seed());
    g.recalc();
  };
  const base = g.spec(12);
  equip(14);
  expect(g.spec(12).power).toBeGreaterThan(base.power);
  equip(31);
  expect(g.spec(12).power).toBe(base.power);
  const discounted = g.spec(20).price;
  equip(19);
  expect(g.spec(20).price).toBeGreaterThan(discounted);
  expect(g.cast(20)).toBe(true);
});
