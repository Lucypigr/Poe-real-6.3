import { it, expect } from "vitest";
import { fresh, Game, restore, spawn } from "../src/game";
import { recommended } from "../src/stars";
it("鐵誓 • 配置、讀回、重擊破甲、護盾與餘震", () => {
  const g = new Game({ ...fresh(), level: 10 });
  expect(g.configure(recommended(0, 10))).toBe(true);
  const a = new Game(restore(JSON.stringify(g.data)));
  expect(a.stats[22]).toBeGreaterThan(0);
  expect(a.cores.has(0)).toBe(true);
  const m = spawn(0, 0, -1.5);
  m.hp = 10000;
  m.cd = 100;
  a.mobs = [m];
  const hits: number[] = [];
  a.onDamage = (e) => hits.push(e.depth);
  expect(a.cast(6)).toBe(true);
  for (let i = 0; i < 70; i++) a.tick(1 / 60, { x: 0, z: 0 });
  expect(m.broken).toBeGreaterThan(0);
  expect(a.shield).toBe(8);
  expect(hits).toEqual([0, 1]);
});
import {
  nodes,
  node,
  points,
  repair,
  legal,
  fee,
  rank,
  guides,
  arts,
} from "../src/stars";
it("六域雙向連線，逐點由起點可達", () => {
  expect(nodes).toHaveLength(180);
  for (let d = 0; d < 6; d++) {
    const sector = nodes.filter((n) => n.d === d);
    expect([
      sector.filter((n) => n.row < 3).length,
      sector.filter((n) => n.row >= 3 && n.core < 0).length,
      sector.filter((n) => n.core >= 0).length,
    ]).toEqual([18, 10, 2]);
  }
  for (const n of nodes) {
    for (const k of n.links) if (k) expect(node(k).links).toContain(n.id);
    const path = nodes
      .filter((m) => m.d === n.d && (m.core < 0 || m.core === n.core))
      .map((m) => m.id);
    expect(repair({ ids: path.reverse() }, 16).ids).toContain(n.id);
  }
});
it("跨區橋接、孤島、等級、重複、點數上限與版本", () => {
  const g = new Game({ ...fresh(), level: 16 });
  expect(g.configure({ ids: [2, 8, 14, 15, 16, 17, 18, 43], job: 1 })).toBe(
    true,
  );
  expect(g.configure({ ids: [2, 8, 14, 15, 16, 17, 43], job: 1 })).toBe(false);
  for (const ids of [
    [1],
    [2, 2],
    [2, 0],
    [2, -1],
    [2, 181],
    nodes.slice(0, 61).map((m) => m.id),
  ])
    expect(legal({ ids, job: -1 }, 16)).toBe(false);
  expect(legal({ ids: [2, 8], job: -1 }, 1)).toBe(false);
  expect(legal({ ids: [2], job: 1 }, 2)).toBe(false);
  expect(() =>
    restore(JSON.stringify({ ...fresh(), stars: { v: 2 } })),
  ).toThrow();
  expect(
    restore(
      JSON.stringify({
        ...fresh(),
        stars: { ids: [2, 2, 1, 33, 44, NaN], job: 13 },
      }),
    ).stars.ids,
  ).toEqual([2, 1]);
});
it("M04 補點冪等，五組規劃獨立，存檔失敗回滾，轉職退款", () => {
  const { stars, ...legacy } = fresh();
  legacy.level = 12;
  legacy.xp = 5;
  legacy.wins = 2;
  legacy.materials[0] = 50;
  const g = new Game(restore(JSON.stringify(legacy)));
  expect(g.data).toMatchObject(legacy);
  expect(points(g.data.level)).toBe(46);
  expect(points(300)).toBe(60);
  for (let i = 0; i < 5; i++)
    expect(g.configure(recommended(i, 16), i)).toBe(true);
  expect(g.data.stars.ids).toHaveLength(0);
  expect(g.configure(recommended(0, 12))).toBe(true);
  const raw = JSON.stringify(g.data);
  const a = new Game(restore(raw));
  expect(restore(JSON.stringify(a.data))).toEqual(a.data);
  const next = recommended(3, 12),
    cost = fee(a.data.stars, next, 12);
  a.save = () => {
    throw Error();
  };
  expect(a.configure(next)).toBe(false);
  expect(a.data.materials[0]).toBe(50);
  expect(a.data.stars.job).toBe(0);
  a.save = () => {};
  expect(a.configure(next)).toBe(true);
  expect(a.data.materials[0]).toBe(50 - cost);
  expect(a.configure({ ids: [], job: -1 })).toBe(true);
  expect(a.cores.size).toBe(0);
  expect(a.stats.every((k) => !k)).toBe(true);
});
import { Trial } from "../src/perf";
import { capacity, learn } from "../src/grimoire";
import { unlock } from "../src/runes";
import { jobs } from "../src/stars";
const roster = jobs.map((name, j) => ({ name, j }));
it.each(roster)("$name 核心機制與專精事件", ({ j }) => {
  const g = new Game({ ...fresh(), level: 16 }),
    a = spawn(0, 0, -1.35),
    b = spawn(0, 0.56, -0.7);
  const build = recommended(j, 16);
  expect(build.ids.length).toBe(60);
  expect(g.configure(build)).toBe(true);
  expect(g.cores.has(j)).toBe(true);
  g.random = () => (j === 1 ? 0 : 0.97);
  g.mobs = [a, b];
  for (const m of g.mobs) {
    m.hp = 50000;
    m.cd = 200;
  }
  g.hp = g.max;
  g.mp = g.mana;
  const events: number[] = [];
  g.onDamage = (e) => {
    if (e.owner === g) {
      expect(e.depth).toBeLessThanOrEqual(1);
      events.push(e.depth);
    }
  };
  const run = (n: number) => {
    for (let i = 0; i < n; i++) g.tick(1 / 60);
  };
  const cast = (k: number, n: number) => {
    expect(g.cast(k)).toBe(true);
    run(n);
  };
  switch (j) {
    case 0:
      cast(6, 64);
      expect(a.broken).toBeGreaterThan(0);
      expect(g.shield).toBeGreaterThan(0);
      break;
    case 1: {
      const t = g.spec(0).cool;
      g.mp = 20;
      cast(0, 24);
      expect(g.spec(0).cool).toBeLessThan(t);
      expect(g.mp).toBeGreaterThan(25);
      expect(g.cd[0]).toBeLessThan(0.02);
      run(100);
      expect(g.spec(0).cool).toBe(t);
      break;
    }
    case 2: {
      cast(7, 25);
      expect(g.shots.some((s) => s.fork)).toBe(true);
      expect(a.slow).toBeGreaterThan(0);
      let back = false;
      for (let i = 0; i < 120; i++) {
        run(1);
        back ||= g.shots.some((s) => s.back);
      }
      expect(back).toBe(true);
      return;
    }
    case 3:
      cast(33, 190);
      expect(g.mine).toBeUndefined();
      expect(a.broken).toBeGreaterThan(0);
      expect(events.filter((x) => x)).toHaveLength(6);
      break;
    case 4:
      cast(3, 62);
      expect(g["shocked"].get(a)).toBeGreaterThan(3);
      cast(21, 60);
      break;
    case 5:
      a.slow = 1;
      cast(2, 39);
      expect(a.freeze).toBeGreaterThan(0);
      expect(g.shield).toBeGreaterThan(0);
      break;
    case 6:
      cast(1, 55);
      expect(b.burn?.left).toBeGreaterThan(3);
      run(100);
      break;
    case 7:
      cast(24, 100);
      expect(g["dots"].get(a)?.get(25)?.stacks).toBeGreaterThanOrEqual(2);
      expect(g["dots"].get(b)?.has(25)).toBe(true);
      break;
    case 8:
      cast(28, 90);
      expect(g.spirits.length).toBe(5);
      g.spirits[0].hp = 0;
      run(3);
      expect(g.spirits.length).toBe(4);
      break;
    case 9:
      expect(g.cast(28)).toBe(false);
      cast(29, 100);
      expect(g.spirits.length).toBe(1);
      expect(g.spirits[0].hp).toBeGreaterThan(1000);
      expect(a.broken).toBeGreaterThan(0);
      expect(g.shield).toBeGreaterThan(0);
      return;
    case 10:
      expect(g.spec(25).blood).toBeGreaterThan(0);
      cast(25, 130);
      expect(g.shield).toBeGreaterThan(0);
      break;
    case 11:
      cast(34, 30);
      g["hurt"](a, g.p, 4, 30);
      expect(g.shield).toBeGreaterThan(0);
      expect(g["counters"]).toBe(1);
      break;
  }
  expect(events).toContain(1);
});
it.each(["barrage", "summon", "cascade"])(
  "百怪 60s 星脈 %s",
  (mode) => {
    const g = new Game(undefined, undefined, 100),
      trial = new Trial(100, true, mode);
    g.data.level = 8;
    expect(
      g.configure(
        recommended(mode === "barrage" ? 2 : mode === "summon" ? 8 : 4, 8),
      ),
    ).toBe(true);
    let hits = 0,
      depth = 0,
      peak = 0,
      army = 0,
      min = 100;
    g.onDamage = (e) => {
      if (e.owner === g) {
        hits++;
        depth = Math.max(depth, e.depth);
      }
    };
    for (let i = 0; i < 3600; i++) {
      trial.tick(g, 1 / 60);
      min = Math.min(min, g.mobs.length);
      peak = Math.max(peak, g.shots.length);
      army = Math.max(army, g.spirits.length);
      g.fx.length = 0;
    }
    console.log("LOAD", mode, hits, depth, peak, army);
    expect(min).toBe(100);
    expect(hits).toBeGreaterThan(0);
    expect(depth).toBeLessThanOrEqual(1);
    expect(peak).toBeLessThanOrEqual(64);
    expect(army).toBeLessThanOrEqual(8);
  },
  30000,
);
// Natural cooldowns and resource costs. Controlled pack and boss spawns without equipment.
function fight(j: number, hybrid: boolean, level: number, pack: boolean) {
  const g = new Game({ ...fresh(), level });
  let seed = 510;
  g.random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const plan = recommended(j, level);
  if (hybrid) {
    const second = recommended((j + 2) % 12, level);
    plan.ids = Array.from(
      new Set([
        ...plan.ids.slice(0, Math.floor(points(level) / 2)),
        ...second.ids.slice(0, Math.floor(points(level) / 2)),
      ]),
    );
  }
  expect(g.configure(plan)).toBe(true);
  const [, id, ...rs] = guides[j];
  const skill =
    learn(id) <= level ? id : [6, 0, 7, 1, 3, 2, 9, 1, 11, 11, 0, 0][j];
  if (skill === id)
    expect(
      g.bind(
        id,
        rs.filter((k) => unlock(k) <= level).slice(0, capacity(level)),
      ),
    ).toBe(true);
  g.hp = g.max;
  g.mp = g.mana;
  g.mobs = pack
    ? Array.from({ length: 9 }, (_, i) =>
        spawn(i % 3, (i % 3) - 1, Math.floor(i / 3) - 1),
      )
    : [spawn(3, 0, -1.1)];
  let hits = 0,
    dmg = 0,
    paid = 0,
    casts = 0,
    primary = 0,
    t = 0;
  g.onDamage = (e) => {
    if (e.owner === g) {
      hits++;
      dmg += e.amount;
      if (e.skill === skill) primary++;
    }
  };
  for (; t < 720 && g.mobs.length && g.hp > 0; t++) {
    if (g.action < 0) {
      const k = !g.cd[skill] || g.mine ? skill : 0;
      const before = g.mp;
      if (g.cast(k)) {
        casts++;
        paid += before - g.mp;
      }
    }
    g.tick(1 / 60);
    g.fx.length = 0;
  }
  expect(hits).toBeGreaterThan(0);
  expect(g.hp).toBeGreaterThan(0);
  return [
    dmg,
    (pack ? 9 : 1) - g.mobs.length,
    +g.hp.toFixed(1),
    +paid.toFixed(1),
    +g.mp.toFixed(1),
    casts,
    primary,
    +(t / 60).toFixed(2),
  ];
}
it("12 專精與 6 混合 × 三階段 × 首領及九敵，無傳奇", () => {
  for (const level of [3, 7, 16])
    for (let i = 0; i < 18; i++) {
      const j = i < 12 ? i : (i - 12) * 2;
      const boss = fight(j, i >= 12, level, false),
        pack = fight(j, i >= 12, level, true);
      console.log("MATRIX " + [level, i, jobs[j], ...boss, ...pack].join(","));
      expect(boss[6] + pack[6]).toBeGreaterThan(0);
    }
}, 30000);

it("唯一巨靈不可與軍團核心、幽冥領主併用", () => {
  const plan = recommended(9, 16);
  expect(legal({ ...plan, job: 8 }, 16)).toBe(false);
  expect(
    legal(
      { ids: nodes.filter((n) => n.d === 4).map((n) => n.id), job: -1 },
      16,
    ),
  ).toBe(false);
});
import { create, relicBase } from "../src/arsenal";
it("等級升階只解鎖一次，鐵砂不足不重置，Lv16 仍可繼續升級", () => {
  const g = new Game({ ...fresh(), level: 15 });
  expect(g.configure(recommended(0, 15))).toBe(true);
  expect(g.configure({ ids: [], job: -1 })).toBe(false);
  for (const level of [16, 17]) {
    g.data.xp = g.need - 1;
    const m = spawn(0, 0, -1.5);
    m.hp = 1;
    g.mobs = [m];
    expect(g.cast(0)).toBe(true);
    for (let i = 0; i < 60; i++) g.tick(1 / 60);
    expect(g.data.level).toBe(level);
    expect(points(level) - g.data.stars.ids.length).toBe(2);
    expect(restore(JSON.stringify(g.data)).stars.ids.length).toBe(58);
  }
});
it("M04 裂城者＋M03 蓄力與星脈獨立結算，換裝不重複累加", () => {
  const g = new Game({ ...fresh(), level: 10 });
  g.data.bag.push(create(relicBase[0], 8, 3, () => 0.4, 0));
  expect(g.equip(0)).toBe(true);
  expect(g.bind(12, [18, 22, 21])).toBe(true);
  expect(g.configure(recommended(0, 10))).toBe(true);
  const stats = g.stats.slice();
  g.recalc();
  g.recalc();
  expect(g.stats).toEqual(stats);
  const m = spawn(0, 0, -0.6);
  m.hp = 1e5;
  m.freeze = 3;
  m.cd = 500;
  g.mobs = [m];
  const events: number[] = [];
  g.onDamage = (e) => {
    if (e.owner === g) events.push(e.sourceId);
  };
  expect(g.cast(12, 0)).toBe(true);
  for (let i = 0; i < 160; i++) g.tick(1 / 60);
  expect(events.length).toBe(3);
  expect(new Set(events).size).toBe(1);
  expect(new Game(restore(JSON.stringify(g.data))).stats).toEqual(stats);
});
it("階段門檻、轉傷、轉職及舊召喚失效", () => {
  expect([2, 3, 5, 6, 9, 10].map(rank)).toEqual([0, 1, 1, 2, 2, 3]);
  expect(arts.flat().length).toBe(36);
  const g = new Game({ ...fresh(), level: 16 });
  g.data.materials[0] = 100;
  expect(g.configure(recommended(8, 16))).toBe(true);
  expect(g.cast(28)).toBe(true);
  for (let i = 0; i < 80; i++) g.tick(1 / 60);
  expect(g.spirits.length).toBe(5);
  expect(g.configure(recommended(5, 16))).toBe(true);
  expect(g.spirits.length).toBe(0);
  const m = spawn(0, 0, -1.4);
  g.mobs = [m];
  let element = "";
  g.onDamage = (e) => {
    if (e.owner === g) element = e.element;
  };
  expect(g.cast(0)).toBe(true);
  for (let i = 0; i < 25; i++) g.tick(1 / 60);
  expect(element).toBe("冰");
});
// Isolate each specialization without equipment, runes or passives. Drive the
// event handlers directly here, alongside the full cast tests above.
it.each(roster)("$name 三階能力獨立生效與門檻", ({ j }) => {
  for (const level of [3, 6, 10]) {
    const g = new Game({ ...fresh(), level }),
      r = rank(level);
    expect(g.configure({ ids: [], job: j })).toBe(true);
    const a = spawn(0, 0, -1.7),
      b = spawn(0, 0.6, -1.7);
    a.hp = b.hp = 1e5;
    g.mobs = [a, b];
    g.mp = 0;
    g.random = () => (j === 1 ? 0 : 0.99);
    g["recell"]();
    const id = [6, 0, 7, 33, 3, 2, 1, 24, 28, 29, 25, 34][j],
      c = g.spec(id);
    const hit = () => g["damage"](a, c);
    let echoes = 0;
    g.onDamage = (e) => {
      if (e.depth) echoes++;
    };
    switch (j) {
      case 0:
        g["current"] = c;
        g["impact"](6);
        g["updateTimers"](0.01);
        expect(a.broken).toBeGreaterThan(0);
        expect(g.shield).toBe(r >= 2 ? 8 : 0);
        g.clock = 1;
        g["updateTimers"](0.1);
        expect(echoes > 0).toBe(r === 3);
        break;
      case 1:
        g.cd[0] = 1;
        hit();
        expect(g.mp).toBe(4);
        expect(g.cd[0]).toBe(r >= 2 ? 0.85 : 1);
        expect(echoes).toBe(Number(r === 3));
        break;
      case 2:
        g["launch"](c, g.p, 0);
        expect(g.shots[0].limit).toBe(5);
        g["advance"](0.09);
        expect(a.slow > 0).toBe(r >= 2);
        expect(g.shots.some((s) => s.fork)).toBe(r === 3);
        break;
      case 3:
        g["current"] = c;
        g.aim = { x: a.x, z: a.z };
        g["impact"](33);
        expect(g.mine?.end).toBe(2);
        g["detonate"]();
        expect(a.broken > 0).toBe(r >= 2);
        g.clock = 1;
        g["updateTimers"](0.01);
        expect(echoes > 0).toBe(r === 3);
        break;
      case 4:
        hit();
        expect(g["shocked"].get(a)).toBe(4);
        hit();
        expect(g.mp).toBe(r >= 2 ? 3 : 0);
        expect(echoes > 0).toBe(r === 3);
        break;
      case 5:
        hit();
        expect(a.slow).toBe(3);
        hit();
        expect(g.shield).toBe(r >= 2 ? 6 : 0);
        expect(echoes > 0).toBe(r === 3);
        break;
      case 6:
        hit();
        expect(a.burn?.left).toBe(3);
        hit();
        expect(g.mp).toBe(r >= 2 ? 3 : 0);
        expect(!!b.burn).toBe(r === 3);
        break;
      case 7:
        hit();
        expect(g["dots"].get(a)?.get(25)?.stacks).toBe(2);
        hit();
        expect(a.broken > 0).toBe(r >= 2);
        g["dot"](a, c, 24, 2);
        g["updateTimers"](0.51);
        expect(!!g["dots"].get(b)?.has(24)).toBe(r === 3);
        break;
      case 8:
        g["summon"](c);
        expect(g.spirits.length).toBe(4);
        Object.assign(g.spirits[0], { x: 0, z: -2 });
        g["advance"](0.01);
        expect(g.mp > 0).toBe(r >= 2);
        g.spirits[0].hp = 0;
        g["advance"](0.01);
        expect(echoes > 0).toBe(r === 3);
        break;
      case 9:
        g["summon"](c);
        expect(g.spirits[0].hp).toBe((280 + level * 5) * 1.5);
        Object.assign(g.spirits[0], { x: 0, z: -2 });
        g["advance"](0.01);
        expect(a.broken > 0).toBe(r >= 2);
        expect(g.shield).toBe(r === 3 ? 12 : 0);
        break;
      case 10:
        hit();
        hit();
        expect(g.shield).toBe(5);
        expect(g.mp).toBe(r >= 2 ? 4 : 0);
        expect(echoes > 0).toBe(r === 3);
        break;
      case 11:
        g["guard"] = { c, end: 1 };
        g["hurt"](a, g.p, 3, 40);
        expect(g.mp).toBe(6);
        expect(g.shield).toBe(r >= 2 ? 10 : 0);
        expect(echoes > 0).toBe(r === 3);
        break;
    }
  }
});
