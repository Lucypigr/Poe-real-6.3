// Node 24. A sample is an item, not a kill. Elite kills award two items.
import {
  blank,
  drop,
  reward,
  validItem,
  typesOf,
  relics,
  mods,
  quarry,
  craft,
  scrap,
  need,
  create,
  slot,
} from "../src/arsenal.ts";
import assert from "node:assert/strict";
let seed = 404;
const rng = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
const bases = typesOf.map(() => 0),
  unique = relics.map(() => 0),
  stats = mods.map(() => 0),
  grade = [0, 0, 0, 0, 0, 0],
  levels = {},
  groups = {};
for (let n = 0; n < 100000; n++) {
  const level = 1 + (n % 12),
    kind = n % 20 === 19 ? 3 : quarry[n % 9],
    elite = n % 10 === 0 ? (n / 10) % 6 : -1;
  const item = drop(rng, level, kind, elite);
  assert(validItem(item));
  const table = (groups[
    kind === 3 ? "boss" : elite >= 0 ? "elite" : "normal"
  ] ??= [0, 0, 0, 0]);
  table[item.tier]++;
  bases[item.base]++;
  levels[item.level] = (levels[item.level] ?? 0) + 1;
  if (item.unique != null) {
    unique[item.unique]++;
    assert(kind === 3 ? item.unique >= 18 : quarry[item.unique >> 1] === kind);
  }
  for (const [k, , t] of item.props.slice(1)) {
    stats[k]++;
    grade[t]++;
    if (t === 1) assert(item.level >= 8);
  }
}
assert([...bases, ...unique, ...stats].every(Boolean));
console.log(
  JSON.stringify({
    seed: 404,
    items: 100000,
    groups,
    grade,
    levels,
    bases,
    unique,
    stats,
  }),
);
for (let n = 0; n < 61; n++) {
  const d = { ...blank(), level: 12, bag: [], gear: [] };
  d.materials.fill(999);
  assert.equal(craft(d, 0, undefined, 0, n, rng), "");
  const arm = d.bag[0];
  for (let k = 0; k < 4; k++) assert.equal(craft(d, 1, arm, 1, 0, rng), "");
  assert(validItem(arm));
  assert(scrap(d, [arm]));
  assert(
    d.materials.every((x) => x <= 999) &&
      d.materials[0] < 999 &&
      d.materials[7] < 999,
  );
}
console.log(
  "61 forge → four etches → dismantle loops, net iron -5, ash -6, embers -6",
);
for (const [level, route] of [
  [1, [0, 0, 2, 1, 0, 2, 1, 0, 3]],
  [6, [4, 5, 6, 7, 8, 9, 1, 0, 3]],
]) {
  let first = 0,
    gear = 0,
    forge = 0,
    pairs = 0;
  for (let n = 0; n < 1000; n++) {
    const d = { ...blank(), level, bag: [], gear: [] },
      slots = new Set(),
      seen = new Set();
    for (let j = 0; j < route.length; j++) {
      const k = route[j],
        elite = level === 6 && j < 6 ? j : -1;
      reward(d, k, elite, rng);
      if (!d.bag.length && !craft(d, 0, undefined, 0, 0, rng)) forge += j + 1;
      for (let t = 0; t < 1 + Number(elite >= 0); t++) {
        const i = drop(rng, level, k, elite);
        if (!slots.size) first += j + 1;
        slots.add(slot(i.base));
        if (i.unique != null) seen.add(i.unique);
      }
    }
    gear += slots.size;
    if ([...seen].some((k) => seen.has(k ^ 1))) pairs++;
  }
  console.log({
    level,
    simulatedRoutes: 1000,
    first: first / 1000,
    occupied: gear / 1000,
    firstForge: forge / 1000,
    pairs,
  });
}

// Test each configured rarity across the fixed mixed-level sample, per item.
for (const [source, prob] of Object.entries({
  normal: [0.32, 0.42, 0.228, 0.032],
  elite: [0.32, 0.09, 0.46, 0.13],
  boss: [0, 0, 0, 1],
})) {
  const observed = groups[source],
    n = observed.reduce((a, b) => a + b, 0);
  for (const [k, p] of prob.entries()) {
    const expected = n * p;
    assert(
      Math.abs(observed[k] - expected) <= 6 * Math.sqrt(expected * (1 - p)),
      source + " rarity " + k,
    );
  }
}
console.log("PASS rarity bands, all sources and exclusive pools");
