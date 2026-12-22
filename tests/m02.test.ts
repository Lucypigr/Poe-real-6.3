import { it, expect } from "vitest";
import { Game, spawn, restore, fresh, skills, types } from "../src/game";
import { runes, elites, fits, builds } from "../src/runes";
import { Trial, config } from "../src/perf";
import { readFileSync } from "node:fs";
function sim(g: Game, sec: number) {
  for (let i = 0; i < Math.round(sec * 60); i++) g.tick(1 / 60);
}
function arena(k = 3, d = 2) {
  const g = new Game({ ...fresh(), level: 5 });
  g.random = () => 0.5;
  const m = spawn(k, 0, d - 3);
  m.cd = 200;
  m.hp = 5000;
  g.mobs = [m];
  return { g, m };
}
it("loads pre-rune v1, validates bar, unlocks and swaps without duplicating", () => {
  const { bar, sockets, ...old } = fresh();
  const g = new Game(restore(JSON.stringify(old)));
  expect(g.data.bar).toEqual(bar);
  expect(g.bind(2, [0])).toBe(false);
  g.mobs = [spawn(3, 0, -2)];
  g.mobs[0].hp = 1;
  g.cast(0);
  sim(g, 0.5);
  expect(g.bind(2, [0])).toBe(true);
  expect(g.bind(2, [0, 0])).toBe(false);
  expect(g.bind(2, [0, 1, 2])).toBe(false);
  g.slot(2, 4);
  g.slot(0, 9);
  expect(restore(JSON.stringify(g.data)).bar).toEqual([9, 1, 4, 3, 2, 5]);
  expect(restore(JSON.stringify(g.data)).sockets[2]).toEqual([0]);
  expect(g.bind(2, [])).toBe(true);
  for (const bad of [
    { bar: [0, 0, 1, 3, 4, 5] },
    { sockets: [[0]] },
    { sockets: sockets.map(() => [9]) },
  ])
    expect(() => restore(JSON.stringify({ ...fresh(), ...bad }))).toThrow();
});
it("covers every rune with compatible and incompatible bindings and preserves cast snapshot", () => {
  expect([
    skills.length,
    runes.length,
    types.length,
    elites.length,
    builds.length,
  ]).toEqual([12, 12, 10, 6, 6]);
  const { g } = arena();
  runes.forEach((_, i) => expect(skills.some((_, k) => fits(k, i))).toBe(true));
  expect(g.bind(11, [1])).toBe(false);
  expect(g.bind(0, [11])).toBe(false);
  expect(g.bind(7, [6, 0])).toBe(true);
  expect(g.spec(7)).toMatchObject({ price: 16, cool: 0.75, wind: 0.195 });
  g.cast(7);
  g.bind(7, []);
  sim(g, 0.2);
  expect(g.shots).toHaveLength(3);
});
it("pierces a line once per target and splits only the first contact", () => {
  const { g } = arena();
  g.mobs = Array.from({ length: 7 }, (_, i) =>
    Object.assign(spawn(3, 0, i * 1.3 - 2), { cd: 50 }),
  );
  g.bind(7, [1, 2]);
  g.cast(7);
  sim(g, 0.4);
  expect(g.shots.filter((s) => s.fork)).toHaveLength(2);
  sim(g, 1);
  expect(g.shots).toHaveLength(0);
  expect(g.mobs.every((m) => m.hp === 468)).toBe(true);
});
it("extends chain without revisits", () => {
  const { g } = arena();
  g.mobs = Array.from({ length: 10 }, (_, i) => spawn(3, 0, i * 2 - 2));
  g.bind(3, [3]);
  g.cast(3);
  sim(g, 0.5);
  expect(g.fx.filter((f) => f.id === 3)).toHaveLength(8);
});
it("credits spirit kills to player, enforces cap and releases expired summons", () => {
  const { g, m } = arena();
  m.hp = 1;
  let kills = 0;
  g.onDamage = (e) => {
    if (e.kill) {
      expect(e.owner).toBe(g);
      expect(e.source).not.toBe(g.p);
      kills++;
    }
  };
  g.bind(11, [11, 7]);
  g.cast(11);
  sim(g, 1);
  expect([kills, g.loot.length, g.data.wins]).toEqual([1, 1, 1]);
  for (let i = 0; i < 3; i++) {
    g.mp = 100;
    g.cd.fill(0);
    g.cast(11);
    sim(g, 1);
  }
  expect(g.spirits.length).toBe(4);
  sim(g, 14);
  expect(g.spirits.length).toBe(0);
});
it("fire pulses refresh without recursive ignition and leech stops at max", () => {
  const { g, m } = arena();
  let procs = 0,
    hits = 0;
  g.onDamage = (e) => {
    if (e.owner === g) e.proc ? procs++ : hits++;
  };
  g.hp -= 5;
  g.bind(9, [8, 10]);
  g.cast(9);
  sim(g, 8);
  expect([hits, procs]).toEqual([8, 6]);
  expect(g.hp).toBe(g.max);
  expect(g.fields.length).toBe(0);
  expect(m.burn).toBe(null);
});
it("freeze stacks, bursts and shatters only one generation", () => {
  const { g, m } = arena();
  g.mobs.push(Object.assign(spawn(3, 1, -1), { hp: 2000, cd: 50 }));
  g.bind(10, [9]);
  g.cast(10);
  sim(g, 1.45);
  expect(m.freeze).toBeGreaterThan(0);
  sim(g, 2);
  expect(g.fx.filter((f) => f.id === 8)).toHaveLength(18);
  expect(g.fx.filter((f) => f.id === 22)).toHaveLength(1);
});
it("front shield resists more than flanking, armour and haste affect combat", () => {
  function hit(a: number, elite = -1) {
    const { g, m } = arena(7);
    m.elite = elite;
    g.cast(0);
    for (let i = 0; i < 14; i++) {
      m.a = a;
      g.tick(1 / 60);
    }
    return m.hp;
  }
  expect(hit(Math.PI)).toBeGreaterThan(hit(0));
  expect(hit(0, 1)).toBeGreaterThan(hit(0));
  const { g, m } = arena(4, 5);
  m.elite = 0;
  sim(g, 1);
  expect(m.z).toBeLessThan(0.6);
});
it("telegraphs hazards, frost and storm, bounds reinforcements and disengages", () => {
  for (const e of [2, 3, 4, 5]) {
    const { g, m } = arena(4, 1);
    m.cd = 0;
    m.elite = e;
    sim(g, 0.2);
    expect(m.wind).toBeGreaterThan(0);
    sim(g, 1.1);
    if (e === 2 || e === 4) expect(g.hazards.length).toBe(1);
    if (e === 3) expect(g.chill).toBeGreaterThan(0);
    if (e === 5) {
      expect(g.mobs.some((n) => n.child)).toBe(true);
      sim(g, 20);
      expect(g.mobs.length).toBeLessThanOrEqual(5);
    }
  }
  const { g, m } = arena(8, 6);
  sim(g, 0.5);
  expect(m.state).toBe("繞行");
  g.p.z = 32;
  sim(g, 2);
  expect(m.state).toBe("巡邏");
});
it("rushers withdraw and casters retreat; elite route contains all six marks", () => {
  const { g, m } = arena(5, 4);
  m.cd = 0;
  sim(g, 0.63);
  expect(m.state).toBe("退避");
  const pair = arena(6, 1);
  sim(pair.g, 0.1);
  expect(pair.m.state).toBe("退避");
  const elite = new Game();
  elite.expedition();
  expect(elite.mobs.slice(0, 6).map((m) => m.elite)).toEqual([
    0, 1, 2, 3, 4, 5,
  ]);
});
it.each(["barrage", "summon", "cascade", "treasure"])(
  "keeps 100 live units and bounded objects for %s",
  (mode) => {
    const opts = config(new URLSearchParams("scene=" + mode + "&stress=20"));
    const t = new Trial(opts.count, opts.battle, opts.mode),
      g = new Game(undefined, undefined, opts.count);
    let peak = 0;
    for (let i = 0; i < 600; i++) {
      t.tick(g, 1 / 60);
      g.fx.length = 0;
      peak = Math.max(
        peak,
        mode === "barrage"
          ? g.shots.length
          : mode === "summon"
            ? g.spirits.length
            : mode === "cascade"
              ? g.fields.length
              : g.loot.length,
      );
    }
    expect(g.mobs).toHaveLength(100);
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThanOrEqual(mode === "treasure" ? 150 : 64);
  },
);
it("each ordinary rig preserves sockets and reduces triangles twice", () => {
  for (const n of [
    "Ash",
    "Knife",
    "Choir",
    "Bastion",
    "Fang",
    "Rot",
    "Aegis",
    "Wraith",
    "Rift",
  ]) {
    const b = readFileSync("public/" + n + ".glb"),
      d = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
    const [a, c, e] = d.meshes.map(
      (m: any) => d.accessors[m.primitives[0].indices].count,
    );
    expect(a > c && c > e).toBe(true);
    expect(d.nodes.some((n: any) => n.name === "handslot.r")).toBe(true);
  }
});
it("plays the six new upper-body variations on the hero", () => {
  const b = readFileSync("public/Votary.glb"),
    d = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
  for (let i = 6; i < 12; i++)
    expect(
      d.animations.find((a: any) => a.name === "OathCast" + i)?.channels.length,
    ).toBeGreaterThan(10);
});
it("directed rain lands at requested range and respects maximum", () => {
  for (const range of [2, 15]) {
    const { g } = arena();
    g.cast(8, 0, range);
    expect(g.aim.z).toBeCloseTo(Math.min(8, range) - 3);
  }
});
