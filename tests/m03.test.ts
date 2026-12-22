import { it, expect } from "vitest";
import { Game, fresh, restore, skills, spawn, point, dist } from "../src/game";
import { runes, fits } from "../src/runes";
import { paths } from "../src/grimoire";
function sim(g: Game, t: number) {
  for (let i = 0; i < Math.round(t * 60); i++) g.tick(1 / 60);
}
function stage(id: number, rs: number[] = [], hp = 5000) {
  const g = new Game({ ...fresh(), level: 8 });
  const m = Object.assign(spawn(3, 0, -1.5), { cd: 99, hp });
  g.mobs = [m];
  g.random = () => 0.5;
  const hits: Parameters<NonNullable<Game["onDamage"]>>[0][] = [];
  g.onDamage = (e) => {
    if (e.owner === g) hits.push(e);
  };
  expect(g.bind(id, rs), skills[id][0]).toBe(true);
  return {
    g,
    m,
    hits,
    run: (t = 1) => {
      expect(g.cast(id)).toBe(true);
      sim(g, t);
    },
  };
}
function attack(g: Game, m: ReturnType<typeof spawn>) {
  m.wind = 0.01;
  m.target = { ...g.p };
  m.radius = 2;
  g.tick(1 / 60);
}
it("expands a genuine 12-row layout without moving any item or rune; rejects invalid growing saves", () => {
  const old = {
    ...fresh(),
    level: 5,
    bar: [11, 1, 2, 3, 4, 5],
    bag: [{ base: 3, tier: 0, props: [[2, 11]] }],
    sockets: Array.from({ length: 12 }, (_, i) => (i === 11 ? [7, 11] : [])),
  };
  const d = restore(JSON.stringify(old));
  expect(d.sockets.length).toBe(36);
  expect({ ...d, sockets: d.sockets.slice(0, 12) }).toEqual(old);
  const g = new Game(d);
  expect(g.bind(2, [0, 1, 2])).toBe(false);
  d.level++;
  expect(g.bind(2, [0, 1, 2])).toBe(true);
  expect(g.bind(2, [2, 1, 2])).toBe(false);
  expect(g.bind(2, [0, 1, 2, 6])).toBe(false);
  expect(g.slot(1, 29)).toBe(true);
  g.cast(29);
  sim(g, 1);
  expect(g.spirits.length).toBe(1);
  g.hp = 0;
  const retry = new Game(restore(JSON.stringify(g.data)));
  retry.expedition();
  expect(retry.data).toEqual(d);
  expect(retry.spirits).toHaveLength(0);
  expect(() => restore(JSON.stringify({ ...d, level: 5 }))).toThrow();
  const newbie = new Game();
  expect(newbie.slot(0, 12)).toBe(false);
  expect(newbie.cast(12)).toBe(false);
});
for (let id = 12; id < 36; id++)
  it(skills[id][0] + " release, result & cost", () => {
    const { g, m, hits, run } = stage(id);
    if (id === 25) g.hp = 100;
    const c = g.spec(id);
    run(c.wind - 0.04);
    expect(hits).toHaveLength(0);
    expect(g.mp).toBeLessThan(g.mana);
    sim(g, 0.1);
    if (id === 20) expect(hits).toHaveLength(0);
    if (id === 33) {
      expect(g.mine).toBeDefined();
      sim(g, 0.32);
      expect(g.cast(33)).toBe(true);
      expect(g.mine).toBeUndefined();
    }
    if (id === 34) {
      attack(g, m);
      expect(g.hp).toEqual(g.max);
    }
    if (id === 35) {
      expect(g.hp).toBeLessThan(g.max);
      expect(g.spec(1).power).toEqual(1.5);
      expect(g.spec(1).wind / 0.34).toBeGreaterThan(g.spec(0).wind / 0.18);
      sim(g, 5);
      expect(g.spec(1).power).toEqual(1);
      return;
    }
    if (id === 32) expect(g.immune).toBeGreaterThan(0);
    if (id === 14 || id === 32) expect(g.p.z).toBeGreaterThan(-2.5);
    if (id === 24) g.mobs.push(Object.assign(spawn(4, 0.8, -1), { cd: 99 }));
    sim(g, 2.3);
    expect(hits.length).toBeGreaterThan(0);
    expect(
      hits.every(
        (e) =>
          e.sourceId === c.root.id + 1 &&
          e.skill === id &&
          Number.isFinite(e.amount),
      ),
    ).toBe(true);
    if (id === 12 || id === 27) expect(m.broken).toBeGreaterThan(g.clock);
    if (id === 13 || id === 25 || id === 23)
      expect(hits.length).toBeGreaterThanOrEqual(5);
    if (id === 15) expect(hits.map((e) => e.amount)).toEqual([40, 40, 80]);
    if ([16, 18, 22, 26].includes(id))
      expect(hits.length).toBeGreaterThanOrEqual(2);
    if (id === 24) expect(new Set(hits.map((e) => e.target)).size).toBe(2);
    if (id === 28) expect(g.spirits.length).toBe(3);
    if (id === 29) expect(g.spirits[0].hp).toBeGreaterThan(250);
    if (id === 25) expect(g.hp).toBeGreaterThan(100);
  });
it("48 reachable supports and legal complete paths; single target and mobile pack combat", () => {
  expect(runes).toHaveLength(48);
  for (const [, id, ...rs] of paths) {
    const { g, hits } = stage(id, rs, 520);
    g.mobs.push(spawn(0, 1, -1.6), spawn(4, -1, -1), spawn(6, 1, 1));
    for (const m of g.mobs) m.cd = 0;
    for (let i = 0; i < 300; i++) {
      if (!g.cd[id] || (g.mine && i % 60 === 0)) g.cast(id);
      else if (i > 80 && i % 50 === 0) g.cast(0);
      g.tick(1 / 60, point(0.05, 0.05));
    }
    expect(
      hits.some((e) => e.skill === id),
      skills[id][0],
    ).toBe(true);
    expect(g.hp).toBeGreaterThan(0);
  }
});
// Each support must change simulation output relative to the same seed, without counting its +2 cost.
const hosts = [
  7, 2, 7, 3, 1, 1, 0, 9, 1, 2, 0, 11, 7, 7, 7, 7, 7, 7, 0, 0, 0, 0, 6, 17, 3,
  17, 0, 2, 0, 2, 0, 0, 34, 0, 0, 0, 28, 28, 28, 28, 28, 28, 1, 1, 0, 3, 0, 34,
];
for (const [r, [label]] of runes.entries())
  it(label + " changes simulation", () => {
    const id = hosts[r];
    expect(fits(id, r)).toBe(true);
    function trial(enabled: boolean) {
      const { g, m, hits, run } = stage(
        id,
        enabled ? [r] : [],
        [21, 35].includes(r) ? 145 : [27, 31, 46].includes(r) ? 1 : 5000,
      );
      g.random = () => (r === 19 ? 0.17 : r === 30 || r === 45 ? 0.01 : 0.55);
      g.stats[0] = 5;
      g.hp = 140;
      m.slow = 3;
      if (r === 13 || r === 14 || r === 15) {
        m.z = 7;
        m.x = 0;
      }
      if ([0, 1, 2, 3, 4, 9, 16, 24, 27, 31].includes(r)) {
        for (let i = 0; i < 8; i++)
          g.mobs.push(
            Object.assign(
              spawn(3, i === 0 ? 1 : 0, i === 0 ? -1.4 : i * 0.95),
              { cd: 99, hp: 5000 },
            ),
          );
      }
      run(g.spec(id).wind + 0.02);
      if (r === 13) m.x = 1;
      if (r === 32 || r === 33 || r === 38) attack(g, m);
      const state = () => [
        hits.map((e) => [e.amount, e.critical, e.element, e.depth]),
        g.shots.map((s) => [s.a, s.left, s.x, s.z]),
        g.spirits.map((s) => [s.left, s.cd, s.hp]),
        g.fields.map((f) => [f.radius, f.left]),
        g.mobs.map((m) => [m.broken, m.slow]),
        g.hp,
        g.shield,
        g.cd[id],
        g.spec(id).wind,
      ];
      const a = state();
      if (r === 40) {
        sim(g, 0.4);
        g.cast(0);
      }
      if (r === 47) {
        sim(g, 1.9);
        attack(g, m);
      }
      sim(g, r === 39 ? 10.2 : 1.5);
      return [a, state(), [41, 42, 43, 46].includes(r) ? g.mp : 0];
    }
    expect(trial(true)).not.toEqual(trial(false));
  });
it("keeps crit child kills singular and prevents self-triggering", () => {
  const { g, hits, run } = stage(0, [19, 30, 31], 80);
  g.random = () => 0;
  run();
  expect(hits.map((e) => e.depth)).toEqual([0, 1]);
  expect(g.loot).toHaveLength(1);
  expect(g.data.wins).toBe(1);
});
it("boundaries for projectiles, returning forks and summons", () => {
  const { g } = stage(17, [0, 2, 12]);
  g.bind(28, [36, 37, 39]);
  for (let i = 0; i < 600; i++) {
    if (i % 40 === 0) {
      g.mp = 100;
      g.cd.fill(0);
      g.cast(i % 80 ? 17 : 28);
    }
    g.tick(1 / 60);
    expect(g.shots.length).toBeLessThanOrEqual(64);
    expect(g.spirits.length).toBeLessThanOrEqual(8);
  }
  sim(g, 14);
  expect(g.shots.length + g.spirits.length + g.fields.length).toBe(0);
});
it("preserves three independent build snapshots and rejects tampered locked slots", () => {
  const g = new Game({ ...fresh(), level: 7 });
  for (let i = 0; i < 3; i++) {
    g.slot(1, 12 + i);
    g.bind(12 + i, [6]);
    g.profile(i, false);
  }
  g.bind(14, []);
  const saved = new Game(restore(JSON.stringify(g.data)));
  for (let i = 0; i < 3; i++) {
    expect(saved.profile(i, true)).toBe(true);
    expect(saved.data.bar[1]).toBe(12 + i);
    expect(saved.data.sockets[12 + i]).toEqual([6]);
  }
  expect(() => restore(JSON.stringify({ ...saved.data, level: 2 }))).toThrow();
});
it("blood cannot kill or generate resources and manual detonation charges once", () => {
  const { g, run } = stage(33, [43]);
  g.hp = 20;
  expect(g.cast(33)).toBe(false);
  g.hp = 21;
  run(0.6);
  expect(g.hp).toBe(1);
  expect(g.cast(33)).toBe(true);
  expect(g.hp).toBe(1);
  expect(g.cast(33)).toBe(false);
});
