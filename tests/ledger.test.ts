import { it, expect } from "vitest";
import { fresh, restore } from "../src/game";
import {
  craft,
  create,
  cost,
  scrap,
  validItem,
  bases,
  heat,
} from "../src/arsenal";

it("replays each checkpoint without duplication after an old save is migrated", () => {
  let d = restore(
    JSON.stringify({
      version: 1,
      level: 10,
      xp: 25,
      wins: 2,
      gear: [null, null, null, null],
      bag: [
        {
          base: 1,
          tier: 1,
          props: [
            [0, 5],
            [9, 2],
          ],
        },
      ],
    }),
  );
  d.materials.fill(100);
  const old = structuredClone(d.bag[0]);
  for (const [op, p] of [
    [0, 0],
    [1, 1],
    [1, 1],
    [5, 1],
    [2, 2],
    [4, 2],
    [6, 2],
    [7, 1],
    [0, 0],
    [1, 1],
    [3, 1],
    [7, 1],
  ]) {
    const input = JSON.stringify(d);
    const bill = cost(op),
      arm = d.bag[1],
      balance = d.materials.slice();
    expect(craft(d, op, arm, p, 12, () => 0, true)).toBe("");
    expect(JSON.stringify(d)).toBe(input);
    expect(craft(d, op, arm, p, 12, () => 0)).toBe("");
    if (op === 7) {
      expect(d.bag).toEqual([old]);
      expect(craft(d, 7, arm, 1, 12, () => 0)).not.toBe("");
      expect(d.materials[0] - balance[0]).toBe(1 + arm.tier);
    } else expect(d.materials).toEqual(balance.map((n, i) => n - bill[i]));
    const persisted = JSON.stringify(d);
    d = restore(persisted);
    expect(JSON.stringify(d)).toBe(persisted);
    expect(d.bag[0]).toEqual(old);
    expect(d.bag.length).toBe(op === 7 ? 1 : 2);
  }
});

it("bounds the return at every salvage point across all 61 bases", () => {
  for (let b = 0; b < bases.length; b++)
    for (let rolls = 0; rolls <= 4; rolls++) {
      const d = fresh();
      d.level = 10;
      d.materials.fill(100);
      expect(craft(d, 0, undefined, 0, b, () => 0.5)).toBe("");
      const item = d.bag[0];
      for (let n = 0; n < rolls; n++)
        expect(craft(d, 1, item, 1, b, () => 0.5)).toBe("");
      expect(validItem(item)).toBe(true);
      expect(scrap(d, [item])).toBe(true);
      expect(d.materials[0]).toBeLessThanOrEqual(95);
      expect(d.materials[7]).toBeLessThanOrEqual(98);
      expect(d.materials.every((n) => n <= 100 && n >= 0)).toBe(true);
    }
  for (let n = 1; n <= 6; n++) {
    expect(heat[n]).toBeGreaterThan(0);
    expect(cost(n).every((x) => x >= 0)).toBe(true);
  }
});

it("cannot dismantle locked items by mixing them with ordinary ones", () => {
  const d = fresh();
  d.bag = [
    create(1, 8, 2, () => 0.3),
    { ...create(5, 8, 1, () => 0.4), lock: true },
  ];
  const raw = JSON.stringify(d);
  expect(scrap(d, [...d.bag])).toBe(false);
  expect(JSON.stringify(d)).toBe(raw);
  const other = restore(raw);
  expect(scrap(other, [d.bag[0]])).toBe(false);
  expect(JSON.stringify(other)).toBe(raw);
});
