import { it, expect } from "vitest";
import { fresh, restore, Game, dist, angle } from "../src/game";
import {
  generate,
  here,
  door,
  travel,
  start,
  interact,
  valid,
  clearRoom,
  waypoint,
  target,
  saveHero,
} from "../src/atlas";
function walk(g: Game, to: { x: number; z: number }) {
  const r = here(g.data.atlas.run!);
  for (let n = 0; dist(g.p, to) > 0.1 && n < 300; n++) {
    const way = waypoint(r, g.p, to);
    g.move(g.p, angle(g.p, way), Math.min(0.12, dist(g.p, way)));
  }
  expect(dist(g.p, to)).toBeLessThan(0.2);
}
function fight(g: Game) {
  let i = 0;
  while (
    (!clearRoom(here(g.data.atlas.run!)) || g.action >= 0) &&
    i++ < 3600 &&
    g.hp
  ) {
    if (g.action < 0) {
      const ids = [28, 21, 23, 1, 3, 2, 0];
      for (const k of ids) if (g.cast(k)) break;
    }
    const t = g.mobs[0],
      a = t ? angle(g.p, waypoint(here(g.data.atlas.run!), g.p, t)) : 0;
    g.tick(
      1 / 60,
      t && dist(g.p, t) > 2
        ? { x: Math.sin(a), z: Math.cos(a) }
        : { x: 0, z: 0 },
    );
  }
  expect(g.hp).toBeGreaterThan(0);
  expect(g.mobs.length).toBe(0);
}
it("教堂單一分支、導航、戰鬥、事件與戰利品跨室讀回", () => {
  const g = new Game({ ...fresh(), level: 16 });
  start(g, 0, 0, 782);
  const a = g.data.atlas.run!;
  expect(valid(a, true)).toBe(true);
  for (const id of [1, 2, 3, 4, 5, 6, 7].slice(0, a.boss - 1)) {
    walk(g, door(here(a), 0));
    expect(travel(g, 0)).toBe(true);
    fight(g);
    if (here(a).doors.some((j) => j === a.boss + 1)) {
      const k = here(a).doors.indexOf(a.boss + 1);
      walk(g, door(here(a), k));
      expect(travel(g, k)).toBe(true);
      walk(g, door(here(a), k));
      expect(travel(g, k)).toBe(true);
      walk(g, target(here(a)));
      interact(g);
      expect(g.loot.length).toBe(3);
      saveHero(g);
      const h = new Game(restore(JSON.stringify(g.data)));
      expect(h.loot.length).toBe(3);
      interact(h);
      expect(h.loot.length).toBe(3);
      return;
    }
  }
  throw Error("missing branch");
});
import {
  regions,
  events,
  leave,
  retryRun,
  radius,
  free,
  templates,
} from "../src/atlas";
function round(g: Game) {
  saveHero(g);
  return new Game(restore(JSON.stringify(g.data)));
}
it.each(regions.map((name, zone) => ({ zone, name })))(
  "$name · 入口、戰鬥、換房、擊殺首領與出口",
  ({ zone }) => {
    let g = new Game({ ...fresh(), level: 16 });
    g.data.atlas.unlocked = zone + 1;
    expect(start(g, zone, 0, 1101 + zone)).toBe(true);
    for (let i = 0; i < g.data.atlas.run!.boss; i++) {
      const r = here(g.data.atlas.run!);
      const k = r.doors.indexOf(i + 1);
      walk(g, door(r, k));
      expect(travel(g, k)).toBe(true);
      g = round(g);
      fight(g);
      g = round(g);
      expect(g.mobs).toHaveLength(0);
    }
    const a = g.data.atlas.run!;
    expect(a.finished).toBe(true);
    expect(g.data.wins).toBe(1);
    expect(g.data.atlas.unlocked).toBe(Math.min(6, zone + 2));
    walk(g, target(here(a)));
    expect(leave(g)).toBe(true);
    expect(g.data.atlas.run).toBeNull();
  },
);
function fixture(e: number) {
  const g = new Game({ ...fresh(), level: 16 });
  g.data.materials.fill(50);
  for (let seed = 100; seed < 500; seed++) {
    const a = generate(seed, 0, 0);
    const id = a.rooms.findIndex((r) => r.event === e);
    if (id === -1) continue;
    a.at = id;
    g.data.atlas.run = a;
    a.hero.hp = g.max;
    a.hero.mp = g.mana;
    const h = new Game(g.data);
    walk(h, target(here(a)));
    return h;
  }
  throw Error("no seed");
}
it.each(events.map((name, e) => ({ e, name })))(
  "$name · 互動、保存、結算與防重領",
  ({ e }) => {
    let g = fixture(e);
    for (let i = 0; i < (e === 7 ? 3 : 1); i++) {
      const r = here(g.data.atlas.run!);
      walk(g, target(r));
      interact(g, e === 7 ? (i + r.clue) % 3 : 0);
      g = round(g);
    }
    if (here(g.data.atlas.run!).state === "warning") {
      for (let i = 0; i < 150; i++) g.tick(1 / 60);
      g = round(g);
      fight(g);
    }
    const a = g.data.atlas.run!;
    expect(here(a).state).toBe("done");
    if (e === 1 || e === 4) expect(g.blessing).toBeTruthy();
    else if (e === 6) expect(g.data.materials[3]).toBe(52);
    else if (e === 8) expect(g.data.bag).toHaveLength(1);
    else expect(g.loot.length).toBeGreaterThan(0);
    g = round(g);
    const before = JSON.stringify(g.data);
    interact(g);
    expect(JSON.stringify(g.data)).toBe(before);
  },
);
it("倒數失敗、放棄、解謎錯誤與死亡返家不清空進度", () => {
  const g = fixture(11);
  interact(g);
  for (let i = 0; i < 150; i++) g.tick(1 / 60);
  const r = here(g.data.atlas.run!);
  r.time = 0.01;
  g.tick(0.02);
  expect(r.state).toBe("failed");
  const p = fixture(7);
  interact(p, (here(p.data.atlas.run!).clue + 1) % 3);
  expect(here(p.data.atlas.run!).state).toBe("failed");
  const h = fixture(8);
  interact(h, -1);
  expect(h.data.bag).toHaveLength(0);
  g.hp = 0;
  retryRun(g);
  expect(g.hp).toBe(g.max);
  expect(g.data.atlas.run!.at).toBe(0);
  expect(g.data.level).toBe(16);
});
it.each([0, 1, 2, 3, 4, 5])("危險 %i 預警、命中、範圍外安全", (zone) => {
  const a = generate(123, zone, 0);
  a.at = 1;
  const r = here(a);
  r.enemies = [];
  r.state = "idle";
  a.hero.hp = 200;
  const g = new Game({
    ...fresh(),
    level: 12,
    atlas: { unlocked: zone + 1, run: a },
  });
  g.p = { ...r.risk! };
  for (let i = 0; i < 145; i++) g.tick(1 / 60);
  expect(g.hp).toBe(200);
  for (let i = 0; i < 10; i++) g.tick(1 / 60);
  expect(g.hp).toBeLessThan(200);
  g.p = { x: 0, z: 0 };
  const hp = g.hp;
  for (let i = 0; i < 310; i++) g.tick(1 / 60);
  expect(g.hp).toBe(hp);
});
import { clearLine } from "../src/atlas";
it("10k graph, clearance, door pairs, loot branches, save replay, 18 fallbacks", () => {
  const seen = new Set<number>(),
    times: number[] = [],
    d = fresh();
  let min = 99,
    max = 0,
    retries = 0,
    fallbacks = 0,
    rooms = 0;
  for (let i = 0; i < 10000; i++) {
    const seed = Math.imul(i + 1, 2654435761) >>> 0,
      z = i % 6,
      t = Math.floor(i / 6) % 3;
    const start = performance.now(),
      a = generate(seed, z, t);
    times.push(performance.now() - start);
    if (a.fallback) fallbacks++;
    if (a.seed !== seed) retries++;
    if (
      !valid(a, true) ||
      !free(a.rooms[a.boss], 0, a.rooms[a.boss].h - 1) ||
      a.rooms.filter((r) => r.doors.filter((x) => x >= 0).length > 2).length < 2
    )
      throw Error("graph " + seed);
    rooms += a.rooms.length;
    min = Math.min(min, a.rooms.length);
    max = Math.max(max, a.rooms.length);
    for (const r of a.rooms) {
      seen.add(r.model);
      for (const [k, id] of r.doors.entries())
        if (
          id >= 0 &&
          (!clearLine(r, { x: 0, z: 0 }, door(r, k), 0.85) ||
            (r.risk &&
              Math.min(Math.abs(r.risk.x), Math.abs(r.risk.z)) <= radius[z]))
        )
          throw Error("blocked " + seed);
    }
    d.atlas = { unlocked: z + 1, run: a };
    if (
      JSON.stringify(restore(JSON.stringify(d)).atlas.run) !==
        JSON.stringify(a) ||
      JSON.stringify(generate(seed, z, t)) !== JSON.stringify(a)
    )
      throw Error("save " + seed);
  }
  for (let i = 0; i < 18; i++)
    expect(generate(5, i % 6, Math.floor(i / 6), 0).fallback).toBe(true);
  expect(seen.size).toBe(templates.length);
  times.sort((a, b) => a - b);
  console.log({
    rooms,
    min,
    max,
    retries,
    fallbacks,
    median: times[5000],
    p95: times[9500],
  });
}, 120000);
it("舊角色兼容、跨區鎖定、未知版本及破損布局不覆蓋", () => {
  const { atlas, ...legacy } = fresh();
  const d = restore(JSON.stringify(legacy));
  expect(d.atlas).toEqual(atlas);
  const g = new Game(d);
  expect(start(g, 5, 1, 7)).toBe(false);
  start(g, 0, 0, 7);
  const a = d.atlas.run!;
  expect(travel(g, 0)).toBe(false);
  const old = a.v;
  Object.assign(a, { v: 2 });
  expect(() => restore(JSON.stringify(d))).toThrow();
  a.v = old;
  a.rooms[1].doors[2] = -1;
  expect(() => restore(JSON.stringify(d))).toThrow();
});
it("快速往返百次，跨室狀態和 10 分鐘探索計時保持一致", () => {
  let g = new Game({ ...fresh(), level: 16 });
  start(g, 0, 0, 1101);
  walk(g, door(here(g.data.atlas.run!), 0));
  travel(g, 0);
  fight(g);
  const loot = JSON.stringify(g.loot),
    exp = g.data.xp;
  for (let i = 0; i < 100; i++) {
    const k = i % 2 ? 0 : 2;
    walk(g, door(here(g.data.atlas.run!), k));
    expect(travel(g, k)).toBe(true);
    for (let j = 0; j < 360; j++) g.tick(1 / 60);
    g = round(g);
  }
  expect(JSON.stringify(g.loot)).toBe(loot);
  expect(g.data.xp).toBe(exp);
  expect(g.mobs).toHaveLength(0);
});
it("商人和熔爐材料不足不扣款，保留再次啟動機會", () => {
  for (const e of [6, 8]) {
    const g = fixture(e);
    g.data.materials.fill(0);
    const before = JSON.stringify(g.data);
    interact(g);
    expect(JSON.stringify(g.data)).toBe(before);
  }
});
